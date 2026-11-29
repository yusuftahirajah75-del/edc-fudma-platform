import { prisma } from '../../config/prisma';
import { PaymentStatus, OrderStatus, CustomRequestStatus, QuotationStatus } from '@prisma/client';

export class AnalyticsService {
  static async getOverviewMetrics() {
    // 1. Verified Revenue (ONLY SUCCESSFUL payments)
    const verifiedRevenueAggregate = await prisma.payment.aggregate({
      where: { status: PaymentStatus.SUCCESSFUL },
      _sum: { amount: true }
    });
    const verifiedRevenue = Number(verifiedRevenueAggregate._sum.amount || 0);

    // 2. Pending Payments (PENDING payments)
    const pendingPaymentsAggregate = await prisma.payment.aggregate({
      where: { status: PaymentStatus.PENDING },
      _sum: { amount: true },
      _count: { id: true }
    });
    const pendingRevenue = Number(pendingPaymentsAggregate._sum.amount || 0);
    const pendingPaymentsCount = pendingPaymentsAggregate._count.id;

    // 3. Total Orders & Status Breakdown
    const [totalOrders, paidOrders, completedOrders, activeWorkload] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: OrderStatus.PAID } }),
      prisma.order.count({ where: { status: OrderStatus.COMPLETED } }),
      prisma.order.count({
        where: {
          status: {
            in: [
              OrderStatus.PAID,
              OrderStatus.PROCESSING,
              OrderStatus.AWAITING_DESIGN_APPROVAL,
              OrderStatus.READY_FOR_PICKUP,
              OrderStatus.OUT_FOR_DELIVERY
            ]
          }
        }
      })
    ]);

    // 4. Orders by Unit
    const units = await prisma.unit.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        _count: { select: { orders: true, customOrderRequests: true } }
      }
    });

    // 5. Total Customers & Repeat Customers
    const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
    const repeatCustomerGroup = await prisma.order.groupBy({
      by: ['customerId'],
      _count: { id: true },
      having: { id: { _count: { gt: 1 } } }
    });
    const repeatCustomersCount = repeatCustomerGroup.length;

    // 6. Outstanding Quotations
    const outstandingQuotationsCount = await prisma.quotation.count({
      where: { status: QuotationStatus.SENT, validUntil: { gte: new Date() } }
    });

    // 7. Inventory Low Stock Alerts
    const lowStockCount = await prisma.inventory.count({
      where: {
        isTracked: true,
        quantityOnHand: { lte: 5 }
      }
    });

    // 8. Pending Custom Requests
    const pendingCustomRequestsCount = await prisma.customOrderRequest.count({
      where: { status: CustomRequestStatus.PENDING_REVIEW }
    });

    return {
      // Flat convenience fields for AdminDashboardOverview frontend
      totalRevenue: verifiedRevenue,
      totalOrders,
      pendingOrders: pendingPaymentsCount,
      inProductionOrders: activeWorkload,
      pendingCustomRequests: pendingCustomRequestsCount,

      // Structured fields for API contract & automated test suite
      revenue: {
        verifiedTotalNGN: verifiedRevenue,
        pendingTotalNGN: pendingRevenue,
        pendingCount: pendingPaymentsCount,
        currency: 'NGN'
      },
      orders: {
        total: totalOrders,
        paid: paidOrders,
        completed: completedOrders,
        activeWorkload
      },
      customers: {
        total: totalCustomers,
        repeatCustomers: repeatCustomersCount,
        repeatCustomerRate: totalCustomers > 0 ? ((repeatCustomersCount / totalCustomers) * 100).toFixed(1) + '%' : '0%'
      },
      operations: {
        outstandingQuotations: outstandingQuotationsCount,
        lowStockItems: lowStockCount,
        pendingCustomRequests: pendingCustomRequestsCount
      },
      unitBreakdown: units.map(u => ({
        unitCode: u.code,
        unitName: u.name,
        ordersCount: u._count.orders,
        customRequestsCount: u._count.customOrderRequests
      }))
    };
  }

  static async getRevenueByUnit() {
    const units = await prisma.unit.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        _count: {
          select: { orders: true }
        },
        orders: {
          where: {
            payments: {
              some: { status: PaymentStatus.SUCCESSFUL }
            }
          },
          select: {
            payments: {
              where: { status: PaymentStatus.SUCCESSFUL },
              select: { amount: true }
            }
          }
        }
      }
    });

    return units.map(u => {
      let unitTotal = 0;
      for (const order of u.orders) {
        for (const payment of order.payments) {
          unitTotal += Number(payment.amount);
        }
      }
      return {
        unitId: u.id,
        unitName: u.name,
        unitCode: u.code,
        verifiedRevenueNGN: unitTotal,
        revenue: unitTotal,
        orderCount: u._count.orders
      };
    });
  }

  static async getTopProducts(limit = 10) {
    const topOrderItems = await prisma.orderItem.groupBy({
      by: ['productName'],
      _sum: { quantity: true, totalPrice: true },
      _count: { id: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit
    });

    return topOrderItems.map(item => ({
      productName: item.productName,
      totalQuantitySold: item._sum.quantity || 0,
      totalRevenueNGN: Number(item._sum.totalPrice || 0),
      orderCount: item._count.id
    }));
  }
}

