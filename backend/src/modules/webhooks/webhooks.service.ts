import crypto from 'crypto';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { BadRequestError } from '../../utils/errors';
import { PaymentStatus, OrderStatus } from '@prisma/client';

export class WebhooksService {
  static verifyPaystackSignature(rawBody: string | Buffer, signature: string): boolean {
    const hash = crypto
      .createHmac('sha512', env.PAYSTACK_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    return hash === signature;
  }

  static async handlePaystackEvent(eventPayload: any, signature: string, rawBody: string) {
    // 1. Signature check
    // In production, strictly enforce signature
    if (env.NODE_ENV === 'production' || !env.PAYSTACK_WEBHOOK_SECRET.includes('placeholder')) {
      const isValid = this.verifyPaystackSignature(rawBody, signature);
      if (!isValid) {
        throw new BadRequestError('Invalid webhook HMAC signature.');
      }
    }

    const eventType = eventPayload.event;
    const data = eventPayload.data;
    const eventReference = `${eventType}_${data?.id || data?.reference || Date.now()}`;

    // 2. Check for duplicate event (Idempotency)
    const existingEvent = await prisma.paymentEvent.findFirst({
      where: { eventReference }
    });

    if (existingEvent) {
      console.log(`ℹ️ Webhook event '${eventReference}' already processed. Skipping idempotently.`);
      return { status: 'ignored', reason: 'idempotent_duplicate' };
    }

    // 3. Process event
    if (eventType === 'charge.success') {
      const reference = data.reference;
      const payment = await prisma.payment.findUnique({
        where: { paymentReference: reference },
        include: { order: true }
      });

      if (payment) {
        await prisma.$transaction(async (tx) => {
          // Log event
          await tx.paymentEvent.create({
            data: {
              paymentId: payment.id,
              eventType,
              eventReference,
              payload: eventPayload
            }
          });

          if (payment.status !== PaymentStatus.SUCCESSFUL) {
            await tx.payment.update({
              where: { id: payment.id },
              data: {
                status: PaymentStatus.SUCCESSFUL,
                channel: data.channel || 'card',
                paidAt: new Date(data.paid_at || Date.now()),
                verifiedAt: new Date()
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
                reason: `Paystack webhook event: ${eventType} (${eventReference})`,
                customerMessage: 'Payment verified automatically via webhook.'
              }
            });

            await tx.notification.create({
              data: {
                userId: payment.order.customerId,
                title: 'Payment Received',
                message: `Your payment of ₦${Number(payment.amount).toLocaleString()} for Order ${payment.order.orderNumber} has been verified.`,
                type: 'PAYMENT',
                link: `/customer/orders/${payment.orderId}`
              }
            });
          }
        });

        return { status: 'processed', eventReference };
      }
    }

    return { status: 'unhandled_event', eventType };
  }
}

