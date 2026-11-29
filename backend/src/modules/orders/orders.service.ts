import { prisma } from '../../config/prisma';
import { NotFoundError, BadRequestError, ForbiddenError } from '../../utils/errors';
import { generateOrderNumber, generateTrackingCode } from '../../utils/reference';
import { checkoutSchema, updateOrderStatusSchema, assignOrderStaffSchema } from './orders.schema';
import { z } from 'zod';
import { AuthenticatedUser } from '../../middleware/auth';
import { OrderStatus, UserRole, FulfillmentType, DeliveryStatus } from '@prisma/client';

export const VALID_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.DRAFT]: [OrderStatus.SUBMITTED, OrderStatus.AWAITING_PAYMENT, OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  [OrderStatus.SUBMITTED]: [OrderStatus.AWAITING_REVIEW, OrderStatus.AWAITING_PAYMENT, OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.AWAITING_REVIEW]: [OrderStatus.QUOTATION_SENT, OrderStatus.AWAITING_PAYMENT, OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.QUOTATION_SENT]: [OrderStatus.AWAITING_PAYMENT, OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.AWAITING_PAYMENT]: [OrderStatus.PAYMENT_PENDING, OrderStatus.PAID, OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.PAYMENT_PENDING]: [OrderStatus.PAID, OrderStatus.AWAITING_PAYMENT, OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.PAID]: [OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED, OrderStatus.COMPLETED, OrderStatus.AWAITING_CUSTOMER_INFORMATION, OrderStatus.AWAITING_DESIGN_APPROVAL, OrderStatus.REFUND_PENDING, OrderStatus.CANCELLED],
  [OrderStatus.AWAITING_CUSTOMER_INFORMATION]: [OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.AWAITING_DESIGN_APPROVAL]: [OrderStatus.PROCESSING, OrderStatus.READY_FOR_PICKUP, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.PROCESSING]: [OrderStatus.PAID, OrderStatus.READY_FOR_PICKUP, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.COMPLETED, OrderStatus.REFUND_PENDING, OrderStatus.CANCELLED],
  [OrderStatus.READY_FOR_PICKUP]: [OrderStatus.PROCESSING, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED, OrderStatus.COMPLETED, OrderStatus.REFUND_PENDING, OrderStatus.CANCELLED],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.PROCESSING, OrderStatus.DELIVERED, OrderStatus.READY_FOR_PICKUP, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  [OrderStatus.DELIVERED]: [OrderStatus.COMPLETED, OrderStatus.DISPUTED],
  [OrderStatus.COMPLETED]: [OrderStatus.DISPUTED, OrderStatus.REFUND_PENDING, OrderStatus.PROCESSING],
  [OrderStatus.CANCELLED]: [OrderStatus.AWAITING_PAYMENT, OrderStatus.PROCESSING, OrderStatus.REFUND_PENDING],
  [OrderStatus.REFUND_PENDING]: [OrderStatus.REFUNDED, OrderStatus.PAID, OrderStatus.PROCESSING],
  [OrderStatus.REFUNDED]: [],
  [OrderStatus.DISPUTED]: [OrderStatus.PROCESSING, OrderStatus.REFUND_PENDING, OrderStatus.COMPLETED]
};

export class OrdersService {
  static async checkoutFromCart(user: AuthenticatedUser, data: z.infer<typeof checkoutSchema>) {
    // 1. Fetch user's persistent cart with products and inventory
    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: { include: { inventory: true, unit: true } },
            variant: true
          }
        }
      }
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestError('Your shopping cart is empty. Please add items before checking out.');
    }

    // 2. Delivery fee resolution
    let deliveryFee = 0;
    if (data.fulfillmentType !== FulfillmentType.PICKUP) {
      if (!data.deliveryDetails) {
        throw new BadRequestError('Delivery address and recipient details are required for delivery orders.');
      }
      // Check system default delivery fee
      const setting = await prisma.systemSetting.findUnique({ where: { key: 'CAMPUS_DELIVERY_FEE' } });
      deliveryFee = setting ? Number(setting.value) : 500.00;
    }

    // 3. Execute Checkout in safe ACID transaction
    return prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsToCreate: any[] = [];
      let primaryUnitId: string | null = null;

      for (const item of cart.items) {
        if (item.product.publicationStatus !== 'PUBLISHED' || !item.product.isAvailable) {
          throw new BadRequestError(`Product '${item.product.name}' is no longer available.`);
        }

        if (item.product.isQuotationOnly) {
          throw new BadRequestError(`Product '${item.product.name}' requires quotation approval.`);
        }

        if (!primaryUnitId) {
          primaryUnitId = item.product.unitId;
        }

        // Validate and reserve inventory atomically
        if (item.product.inventory && item.product.inventory.isTracked) {
          const available = item.product.inventory.quantityOnHand - item.product.inventory.reservedQuantity;
          if (available < item.quantity) {
            throw new BadRequestError(
              `Stock depleted for '${item.product.name}'. Requested: ${item.quantity}, Available: ${Math.max(0, available)}.`
            );
          }

          // Atomically reserve quantity
          await tx.inventory.update({
            where: { productId: item.productId },
            data: {
              reservedQuantity: { increment: item.quantity }
            }
          });
        }

        const effectiveBasePrice = item.product.discountPrice
          ? Number(item.product.discountPrice)
          : Number(item.product.basePrice);
        const additionalPrice = item.variant ? Number(item.variant.additionalPrice) : 0;
        const unitPrice = effectiveBasePrice + additionalPrice;
        const lineTotal = unitPrice * item.quantity;
        subtotal += lineTotal;

        orderItemsToCreate.push({
          productId: item.productId,
          variantId: item.variantId,
          productName: item.product.name,
          variantName: item.variant?.name || null,
          quantity: item.quantity,
          unitPrice,
          totalPrice: lineTotal,
          customizationDetails: item.customizationNotes ? { notes: item.customizationNotes } : undefined
        });
      }

      const totalAmount = subtotal + deliveryFee;
      const orderNumber = generateOrderNumber();

      // Create Order
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId: user.id,
          unitId: primaryUnitId,
          status: OrderStatus.AWAITING_PAYMENT,
          fulfillmentType: data.fulfillmentType,
          subtotal,
          deliveryFee,
          totalAmount,
          specialInstructions: data.specialInstructions,
          items: {
            create: orderItemsToCreate
          },
          statusHistory: {
            create: {
              previousStatus: null,
              newStatus: OrderStatus.AWAITING_PAYMENT,
              changedById: user.id,
              reason: 'Order placed via online checkout',
              customerMessage: 'Order received. Please complete payment to begin processing.'
            }
          },
          ...(data.fulfillmentType !== FulfillmentType.PICKUP && data.deliveryDetails && {
            delivery: {
              create: {
                recipientName: data.deliveryDetails.recipientName,
                recipientPhone: data.deliveryDetails.recipientPhone,
                address: data.deliveryDetails.address,
                campusLocation: data.deliveryDetails.campusLocation,
                deliveryFee,
                trackingCode: generateTrackingCode(),
                status: DeliveryStatus.SCHEDULED
              }
            }
          })
        },
        include: {
          items: true,
          delivery: true,
          unit: true
        }
      });

      // Clear user's shopping cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id }
      });

      // Send Customer In-App Notification
      await tx.notification.create({
        data: {
          userId: user.id,
          title: 'Order Placed Successfully',
          message: `Your order ${orderNumber} has been created. Total amount: ₦${totalAmount.toLocaleString()}.`,
          type: 'ORDER',
          link: `/customer/orders/${order.id}`
        }
      });

      return order;
    });
  }

  static async getOrders(user: AuthenticatedUser, filters: { unitId?: string; status?: OrderStatus; search?: string }) {
    let where: any = {};

    if (user.role === UserRole.CUSTOMER) {
      where.customerId = user.id;
    } else if (
      user.role === UserRole.SUPER_ADMIN ||
      user.role === UserRole.CENTER_ADMIN ||
      user.role === UserRole.FINANCE_OFFICER ||
      user.assignedUnitIds.length === 0
    ) {
      if (filters.unitId) where.unitId = filters.unitId;
    } else {
      // Unit Staff / Manager with explicit unit assignment
      where.unitId = { in: user.assignedUnitIds };
      if (filters.unitId && user.assignedUnitIds.includes(filters.unitId)) {
        where.unitId = filters.unitId;
      }
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.search) {
      where.OR = [
        { orderNumber: { contains: filters.search, mode: 'insensitive' } },
        { customer: { fullName: { contains: filters.search, mode: 'insensitive' } } }
      ];
    }

    return prisma.order.findMany({
      where,
      include: {
        unit: { select: { id: true, name: true, code: true } },
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        items: true,
        payments: { select: { id: true, status: true, paymentReference: true, amount: true } },
        delivery: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getOrderById(id: string, user: AuthenticatedUser) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        unit: true,
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, images: { take: 1 } }
            }
          }
        },
        payments: true,
        statusHistory: {
          include: { changedBy: { select: { fullName: true } } },
          orderBy: { createdAt: 'desc' }
        },
        assignments: {
          include: { staff: { select: { id: true, fullName: true, email: true } } }
        },
        productionUpdates: {
          include: { recordedBy: { select: { fullName: true } } },
          orderBy: { createdAt: 'desc' }
        },
        designProofs: {
          include: { uploadedBy: { select: { fullName: true } } },
          orderBy: { createdAt: 'desc' }
        },
        delivery: true
      }
    });

    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    // Ownership & isolation
    if (user.role === UserRole.CUSTOMER && order.customerId !== user.id) {
      throw new ForbiddenError('You are not authorized to view this order.');
    }

    if (
      user.role !== UserRole.CUSTOMER &&
      user.role !== UserRole.SUPER_ADMIN &&
      user.role !== UserRole.CENTER_ADMIN &&
      user.role !== UserRole.FINANCE_OFFICER &&
      order.unitId &&
      !user.assignedUnitIds.includes(order.unitId)
    ) {
      throw new ForbiddenError('You do not have access to orders for this business unit.');
    }

    return order;
  }

  static async trackOrderByNumber(orderNumber: string) {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      select: {
        orderNumber: true,
        status: true,
        fulfillmentType: true,
        createdAt: true,
        updatedAt: true,
        unit: { select: { name: true, code: true } },
        statusHistory: {
          select: {
            newStatus: true,
            customerMessage: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        },
        productionUpdates: {
          select: {
            stage: true,
            description: true,
            progressPercentage: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        },
        delivery: {
          select: {
            status: true,
            trackingCode: true,
            dispatchedAt: true,
            deliveredAt: true
          }
        }
      }
    });

    if (!order) {
      throw new NotFoundError(`Order '${orderNumber}' not found.`);
    }

    return order;
  }

  static async updateOrderStatus(
    orderId: string,
    actorUser: AuthenticatedUser,
    data: z.infer<typeof updateOrderStatusSchema>
  ) {
    const order = await this.getOrderById(orderId, actorUser);

    const allowedNextStatuses = VALID_ORDER_TRANSITIONS[order.status] || [];
    if (!allowedNextStatuses.includes(data.status)) {
      throw new BadRequestError(
        `Invalid status transition from '${order.status}' to '${data.status}'. Allowed transitions: [${allowedNextStatuses.join(', ')}]`
      );
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status: data.status },
        include: { unit: true, customer: true }
      });

      // Record immutable status transition
      await tx.orderStatusHistory.create({
        data: {
          orderId,
          previousStatus: order.status,
          newStatus: data.status,
          changedById: actorUser.id,
          reason: data.reason,
          customerMessage: data.customerMessage || `Order status updated to ${data.status}`
        }
      });

      // If transition to COMPLETED, release stock from reserved and decrement onHand
      if (data.status === OrderStatus.COMPLETED) {
        for (const item of order.items) {
          if (item.productId) {
            await tx.inventory.updateMany({
              where: { productId: item.productId, isTracked: true },
              data: {
                quantityOnHand: { decrement: item.quantity },
                reservedQuantity: { decrement: item.quantity }
              }
            });
          }
        }
      }

      // If CANCELLED, release reserved stock
      if (data.status === OrderStatus.CANCELLED) {
        for (const item of order.items) {
          if (item.productId) {
            await tx.inventory.updateMany({
              where: { productId: item.productId, isTracked: true },
              data: {
                reservedQuantity: { decrement: item.quantity }
              }
            });
          }
        }
      }

      // Notify customer
      await tx.notification.create({
        data: {
          userId: order.customerId,
          title: `Order Status Update: ${data.status}`,
          message: data.customerMessage || `Your order ${order.orderNumber} is now ${data.status}.`,
          type: 'ORDER',
          link: `/customer/orders/${order.id}`
        }
      });

      return updated;
    });
  }

  static async assignStaff(orderId: string, actorUser: AuthenticatedUser, data: z.infer<typeof assignOrderStaffSchema>) {
    await this.getOrderById(orderId, actorUser);

    const assignment = await prisma.orderAssignment.create({
      data: {
        orderId,
        staffId: data.staffId,
        roleInOrder: data.roleInOrder,
        notes: data.notes
      },
      include: {
        staff: { select: { fullName: true, email: true } },
        order: { select: { orderNumber: true } }
      }
    });

    await prisma.notification.create({
      data: {
        userId: data.staffId,
        title: 'New Order Assignment',
        message: `You have been assigned as ${data.roleInOrder} for Order ${assignment.order.orderNumber}.`,
        type: 'ORDER',
        link: `/staff/orders/${orderId}`
      }
    });

    return assignment;
  }
}

