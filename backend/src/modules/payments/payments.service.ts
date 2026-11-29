import { prisma } from '../../config/prisma';
import { NotFoundError, BadRequestError, ForbiddenError } from '../../utils/errors';
import { generatePaymentReference } from '../../utils/reference';
import { env } from '../../config/env';
import { AuthenticatedUser } from '../../middleware/auth';
import { PaymentMethod, PaymentStatus, OrderStatus, RefundStatus, UserRole } from '@prisma/client';
import {
  initializePaymentSchema,
  submitBankTransferSchema,
  verifyBankTransferSchema,
  requestRefundSchema,
  processRefundSchema
} from './payments.schema';
import { z } from 'zod';

export class PaymentsService {
  static async initializePayment(user: AuthenticatedUser, data: z.infer<typeof initializePaymentSchema>) {
    const order = await prisma.order.findUnique({
      where: { id: data.orderId },
      include: { customer: true }
    });

    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    if (order.customerId !== user.id && user.role === UserRole.CUSTOMER) {
      throw new ForbiddenError('You can only initialize payment for your own orders.');
    }

    if (order.status === OrderStatus.PAID || order.status === OrderStatus.COMPLETED) {
      throw new BadRequestError('This order has already been paid for.');
    }

    const reference = generatePaymentReference();
    const amountInKobo = Math.round(Number(order.totalAmount) * 100);

    // Call Paystack Initialize or create authorization contract
    let authorizationUrl = `https://checkout.paystack.com/simulate/${reference}`;
    let accessCode = `sim_acc_${Date.now()}`;

    // If real Paystack key is set and not a placeholder, interact with Paystack API
    if (env.PAYSTACK_SECRET_KEY && !env.PAYSTACK_SECRET_KEY.includes('placeholder')) {
      try {
        const response = await fetch(`${env.PAYSTACK_BASE_URL}/transaction/initialize`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: order.customer.email,
            amount: amountInKobo,
            reference,
            callback_url: `${env.FRONTEND_URL}/checkout/verify?reference=${reference}`,
            metadata: {
              orderId: order.id,
              orderNumber: order.orderNumber,
              customerId: user.id
            }
          })
        });

        const resData: any = await response.json();
        if (resData.status && resData.data) {
          authorizationUrl = resData.data.authorization_url;
          accessCode = resData.data.access_code;
        }
      } catch (err) {
        console.warn('Paystack live initialization failed, falling back to secure simulated checkout URL:', err);
      }
    }

    // Record Payment in database
    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        paymentReference: reference,
        paystackReference: reference,
        paymentMethod: data.paymentMethod,
        amount: order.totalAmount,
        currency: 'NGN',
        status: PaymentStatus.PENDING,
        metadata: {
          accessCode,
          orderNumber: order.orderNumber
        }
      }
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.PAYMENT_PENDING }
    });

    return {
      paymentId: payment.id,
      paymentReference: reference,
      authorizationUrl,
      accessCode,
      amount: Number(order.totalAmount),
      currency: 'NGN'
    };
  }

  static async verifyPayment(reference: string, user?: AuthenticatedUser) {
    const payment = await prisma.payment.findUnique({
      where: { paymentReference: reference },
      include: {
        order: {
          include: { customer: true, unit: true }
        }
      }
    });

    if (!payment) {
      throw new NotFoundError(`Payment with reference '${reference}' not found.`);
    }

    if (payment.status === PaymentStatus.SUCCESSFUL) {
      return {
        payment,
        isAlreadyVerified: true,
        message: 'Payment was already verified and credited.'
      };
    }

    let isSuccess = false;
    let channel = 'card';
    let paystackData: any = {};

    // In production or when real key is provided, verify against Paystack API
    if (env.PAYSTACK_SECRET_KEY && !env.PAYSTACK_SECRET_KEY.includes('placeholder')) {
      try {
        const response = await fetch(`${env.PAYSTACK_BASE_URL}/transaction/verify/${reference}`, {
          headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` }
        });
        paystackData = await response.json();
        if (paystackData.status && paystackData.data.status === 'success') {
          isSuccess = true;
          channel = paystackData.data.channel || 'card';
        }
      } catch (err) {
        throw new BadRequestError('Failed to communicate with Paystack payment gateway.');
      }
    } else {
      // In sandbox/testing mode, simulation verification succeeds
      isSuccess = true;
      channel = 'sandbox_test_card';
      paystackData = { status: 'success', simulated: true };
    }

    if (!isSuccess) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.FAILED }
      });
      throw new BadRequestError('Payment verification failed on Paystack.');
    }

    return prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.SUCCESSFUL,
          channel,
          paidAt: new Date(),
          verifiedAt: new Date(),
          metadata: {
            ...((payment.metadata as object) || {}),
            paystackResponse: paystackData
          }
        }
      });

      // Update Order Status to PAID
      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: OrderStatus.PAID }
      });

      // Record Order Status Transition
      await tx.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          previousStatus: payment.order.status,
          newStatus: OrderStatus.PAID,
          changedById: user?.id,
          reason: `Payment verified via Paystack (${reference})`,
          customerMessage: 'Payment verified successfully. Production will now commence.'
        }
      });

      // Send Customer Digital Receipt Notification
      await tx.notification.create({
        data: {
          userId: payment.order.customerId,
          title: 'Payment Confirmed - Official Receipt',
          message: `Payment of ₦${Number(payment.amount).toLocaleString()} for Order ${payment.order.orderNumber} confirmed. Ref: ${reference}`,
          type: 'PAYMENT',
          link: `/customer/orders/${payment.orderId}`
        }
      });

      return {
        payment: updatedPayment,
        isAlreadyVerified: false,
        receipt: {
          receiptNumber: `REC-${reference.slice(-8)}`,
          orderNumber: payment.order.orderNumber,
          amountPaid: Number(payment.amount),
          currency: payment.currency,
          channel,
          paidAt: updatedPayment.paidAt,
          customerName: payment.order.customer.fullName,
          unitName: payment.order.unit?.name || 'EDC Central Store'
        }
      };
    });
  }

  static async submitBankTransfer(user: AuthenticatedUser, data: z.infer<typeof submitBankTransferSchema>) {
    const order = await prisma.order.findUnique({ where: { id: data.orderId } });
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    if (order.customerId !== user.id) {
      throw new ForbiddenError('You can only submit payments for your own orders.');
    }

    const reference = generatePaymentReference();

    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        paymentReference: reference,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        amount: order.totalAmount,
        currency: 'NGN',
        status: PaymentStatus.PENDING,
        bankTransferProofUrl: data.bankTransferProofUrl,
        bankTransferNotes: data.bankTransferNotes
      }
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.PAYMENT_PENDING }
    });

    return payment;
  }

  static async verifyBankTransfer(financeUser: AuthenticatedUser, data: z.infer<typeof verifyBankTransferSchema>) {
    const payment = await prisma.payment.findUnique({
      where: { id: data.paymentId },
      include: { order: true }
    });

    if (!payment) {
      throw new NotFoundError('Payment record not found.');
    }

    return prisma.$transaction(async (tx) => {
      if (data.status === 'APPROVE') {
        const updated = await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.SUCCESSFUL,
            verifiedAt: new Date(),
            verifiedById: financeUser.id,
            paidAt: new Date()
          }
        });

        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: OrderStatus.PAID }
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: payment.orderId,
            previousStatus: payment.order.status,
            newStatus: OrderStatus.PAID,
            changedById: financeUser.id,
            reason: `Bank transfer approved by Finance: ${data.notes || 'Funds confirmed in university bank account'}`,
            customerMessage: 'Bank transfer verified by Finance. Order is now confirmed.'
          }
        });

        return updated;
      } else {
        const updated = await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            verifiedById: financeUser.id,
            metadata: { rejectionNotes: data.notes }
          }
        });

        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: OrderStatus.AWAITING_PAYMENT }
        });

        return updated;
      }
    });
  }

  static async requestRefund(user: AuthenticatedUser, data: z.infer<typeof requestRefundSchema>) {
    const payment = await prisma.payment.findUnique({
      where: { id: data.paymentId },
      include: { order: true }
    });

    if (!payment) {
      throw new NotFoundError('Payment record not found.');
    }

    if (payment.order.customerId !== user.id && user.role === UserRole.CUSTOMER) {
      throw new ForbiddenError('You can only request refunds for your own orders.');
    }

    if (payment.status !== PaymentStatus.SUCCESSFUL) {
      throw new BadRequestError('Only successful verified payments can be refunded.');
    }

    const refundReference = `REF-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    return prisma.$transaction(async (tx) => {
      const refund = await tx.refund.create({
        data: {
          paymentId: payment.id,
          refundReference,
          amount: data.amount,
          reason: data.reason,
          status: RefundStatus.REQUESTED,
          requestedById: user.id
        }
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: OrderStatus.REFUND_PENDING }
      });

      return refund;
    });
  }

  static async processRefund(financeUser: AuthenticatedUser, data: z.infer<typeof processRefundSchema>) {
    const refund = await prisma.refund.findUnique({
      where: { id: data.refundId },
      include: { payment: { include: { order: true } } }
    });

    if (!refund) {
      throw new NotFoundError('Refund record not found.');
    }

    return prisma.$transaction(async (tx) => {
      if (data.action === 'APPROVE') {
        const updated = await tx.refund.update({
          where: { id: refund.id },
          data: {
            status: RefundStatus.APPROVED,
            processedById: financeUser.id,
            processedAt: new Date(),
            notes: data.notes
          }
        });

        await tx.payment.update({
          where: { id: refund.paymentId },
          data: { status: PaymentStatus.REFUNDED }
        });

        await tx.order.update({
          where: { id: refund.payment.orderId },
          data: { status: OrderStatus.REFUNDED }
        });

        return updated;
      } else {
        return tx.refund.update({
          where: { id: refund.id },
          data: {
            status: RefundStatus.REJECTED,
            processedById: financeUser.id,
            processedAt: new Date(),
            notes: data.notes
          }
        });
      }
    });
  }
}

