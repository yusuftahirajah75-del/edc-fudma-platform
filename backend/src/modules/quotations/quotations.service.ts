import { prisma } from '../../config/prisma';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../utils/errors';
import { generateQuotationNumber, generateOrderNumber } from '../../utils/reference';
import { createQuotationSchema, rejectQuotationSchema } from './quotations.schema';
import { z } from 'zod';
import { AuthenticatedUser } from '../../middleware/auth';
import { UserRole, QuotationStatus, OrderStatus, CustomRequestStatus } from '@prisma/client';

export class QuotationsService {
  static async createQuotation(staffUser: AuthenticatedUser, data: z.infer<typeof createQuotationSchema>) {
    // Check unit access
    if (
      staffUser.role !== UserRole.SUPER_ADMIN &&
      staffUser.role !== UserRole.CENTER_ADMIN &&
      !staffUser.assignedUnitIds.includes(data.unitId)
    ) {
      throw new ForbiddenError('You are not authorized to create quotations for this business unit.');
    }

    const quotationNumber = generateQuotationNumber();
    const validUntil = new Date(Date.now() + data.validDays * 24 * 60 * 60 * 1000);

    // Calculate subtotal accurately on backend
    let subtotal = 0;
    const computedItems = data.items.map((item) => {
      const lineTotal = item.quantity * item.unitPrice;
      subtotal += lineTotal;
      return {
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: lineTotal
      };
    });

    const totalAmount = Math.max(0, subtotal - data.discountAmount + data.deliveryFee);

    return prisma.$transaction(async (tx) => {
      const quotation = await tx.quotation.create({
        data: {
          quotationNumber,
          customRequestId: data.customRequestId,
          customerId: data.customerId,
          unitId: data.unitId,
          preparedById: staffUser.id,
          subtotal,
          discountAmount: data.discountAmount,
          deliveryFee: data.deliveryFee,
          totalAmount,
          validUntil,
          status: QuotationStatus.SENT,
          customerNote: data.customerNote,
          termsAndConditions: data.termsAndConditions,
          items: {
            create: computedItems
          }
        },
        include: {
          items: true,
          unit: true,
          customer: { select: { id: true, fullName: true, email: true } },
          preparedBy: { select: { id: true, fullName: true } }
        }
      });

      if (data.customRequestId) {
        await tx.customOrderRequest.update({
          where: { id: data.customRequestId },
          data: { status: CustomRequestStatus.QUOTATION_ISSUED }
        });
      }

      await tx.notification.create({
        data: {
          userId: data.customerId,
          title: 'Official Quotation Issued',
          message: `Quotation ${quotationNumber} has been prepared by ${quotation.unit.name} for ₦${totalAmount.toLocaleString()}.`,
          type: 'QUOTATION',
          link: `/customer/quotations/${quotation.id}`
        }
      });

      return quotation;
    });
  }

  static async getQuotations(user: AuthenticatedUser, unitId?: string, status?: QuotationStatus) {
    let where: any = {};

    if (user.role === UserRole.CUSTOMER) {
      where.customerId = user.id;
    } else if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.CENTER_ADMIN) {
      if (unitId) where.unitId = unitId;
    } else {
      where.unitId = { in: user.assignedUnitIds };
      if (unitId && user.assignedUnitIds.includes(unitId)) {
        where.unitId = unitId;
      }
    }

    if (status) {
      where.status = status;
    }

    return prisma.quotation.findMany({
      where,
      include: {
        unit: { select: { id: true, name: true, code: true } },
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        items: true,
        order: { select: { id: true, orderNumber: true, status: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getQuotationById(id: string, user: AuthenticatedUser) {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        unit: true,
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        preparedBy: { select: { id: true, fullName: true, email: true } },
        items: true,
        customRequest: true,
        order: {
          include: {
            payments: true
          }
        }
      }
    });

    if (!quotation) {
      throw new NotFoundError('Quotation not found.');
    }

    if (user.role === UserRole.CUSTOMER && quotation.customerId !== user.id) {
      throw new ForbiddenError('You are not authorized to view this quotation.');
    }

    if (
      user.role !== UserRole.CUSTOMER &&
      user.role !== UserRole.SUPER_ADMIN &&
      user.role !== UserRole.CENTER_ADMIN &&
      !user.assignedUnitIds.includes(quotation.unitId)
    ) {
      throw new ForbiddenError('You do not have access to quotations for this unit.');
    }

    return quotation;
  }

  static async acceptQuotation(id: string, customerUser: AuthenticatedUser) {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: { items: true, unit: true }
    });

    if (!quotation) {
      throw new NotFoundError('Quotation not found.');
    }

    if (quotation.customerId !== customerUser.id) {
      throw new ForbiddenError('You can only accept quotations issued to your account.');
    }

    if (quotation.status !== QuotationStatus.SENT) {
      throw new BadRequestError(`Quotation cannot be accepted because its status is ${quotation.status}.`);
    }

    if (new Date() > quotation.validUntil) {
      await prisma.quotation.update({
        where: { id },
        data: { status: QuotationStatus.EXPIRED }
      });
      throw new BadRequestError('This quotation has expired. Please request a refreshed quotation.');
    }

    return prisma.$transaction(async (tx) => {
      // 1. Mark quotation accepted
      const acceptedQuotation = await tx.quotation.update({
        where: { id },
        data: {
          status: QuotationStatus.ACCEPTED,
          acceptedAt: new Date()
        }
      });

      // 2. Generate confirmed Order
      const orderNumber = generateOrderNumber();
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId: quotation.customerId,
          unitId: quotation.unitId,
          quotationId: quotation.id,
          status: OrderStatus.AWAITING_PAYMENT,
          subtotal: quotation.subtotal,
          discountAmount: quotation.discountAmount,
          deliveryFee: quotation.deliveryFee,
          totalAmount: quotation.totalAmount,
          specialInstructions: `Created from accepted Quotation ${quotation.quotationNumber}`,
          items: {
            create: quotation.items.map((item) => ({
              productName: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice
            }))
          },
          statusHistory: {
            create: {
              previousStatus: null,
              newStatus: OrderStatus.AWAITING_PAYMENT,
              changedById: customerUser.id,
              reason: 'Quotation accepted by customer',
              customerMessage: 'Quotation accepted. Please proceed to payment to begin production.'
            }
          }
        },
        include: {
          items: true,
          unit: true
        }
      });

      // 3. If there was a linked custom order request, update it
      if (quotation.customRequestId) {
        await tx.customOrderRequest.update({
          where: { id: quotation.customRequestId },
          data: { status: CustomRequestStatus.ACCEPTED }
        });
      }

      // 4. Send notification
      await tx.notification.create({
        data: {
          userId: quotation.customerId,
          title: 'Quotation Accepted - Order Created',
          message: `Order ${orderNumber} created. Total payable: ₦${Number(quotation.totalAmount).toLocaleString()}. Proceed to payment.`,
          type: 'ORDER',
          link: `/customer/orders/${order.id}`
        }
      });

      return {
        quotation: acceptedQuotation,
        order
      };
    });
  }

  static async rejectQuotation(id: string, customerUser: AuthenticatedUser, data: z.infer<typeof rejectQuotationSchema>) {
    const quotation = await prisma.quotation.findUnique({ where: { id } });

    if (!quotation) {
      throw new NotFoundError('Quotation not found.');
    }

    if (quotation.customerId !== customerUser.id) {
      throw new ForbiddenError('You can only reject quotations issued to your account.');
    }

    if (quotation.status !== QuotationStatus.SENT) {
      throw new BadRequestError(`Quotation cannot be rejected because its status is ${quotation.status}.`);
    }

    return prisma.$transaction(async (tx) => {
      const rejected = await tx.quotation.update({
        where: { id },
        data: {
          status: QuotationStatus.REJECTED,
          rejectionReason: data.rejectionReason
        }
      });

      if (quotation.customRequestId) {
        await tx.customOrderRequest.update({
          where: { id: quotation.customRequestId },
          data: { status: CustomRequestStatus.REJECTED }
        });
      }

      return rejected;
    });
  }
}

