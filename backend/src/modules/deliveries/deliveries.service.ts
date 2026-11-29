import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';
import { updateDeliveryStatusSchema } from './deliveries.schema';
import { z } from 'zod';
import { DeliveryStatus, OrderStatus } from '@prisma/client';

export class DeliveriesService {
  static async trackByCode(trackingCode: string) {
    const delivery = await prisma.delivery.findUnique({
      where: { trackingCode },
      include: {
        order: {
          select: {
            orderNumber: true,
            status: true,
            unit: { select: { name: true } },
            items: { select: { productName: true, quantity: true } }
          }
        }
      }
    });

    if (!delivery) {
      throw new NotFoundError(`Delivery with tracking code '${trackingCode}' not found.`);
    }

    return delivery;
  }

  static async updateDeliveryStatus(
    deliveryId: string,
    data: z.infer<typeof updateDeliveryStatusSchema>
  ) {
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: { order: true }
    });

    if (!delivery) {
      throw new NotFoundError('Delivery record not found.');
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.delivery.update({
        where: { id: deliveryId },
        data: {
          status: data.status,
          proofOfDeliveryUrl: data.proofOfDeliveryUrl,
          notes: data.notes,
          ...(data.status === DeliveryStatus.DISPATCHED && { dispatchedAt: new Date() }),
          ...(data.status === DeliveryStatus.DELIVERED && { deliveredAt: new Date() })
        }
      });

      // Synchronize Order status
      if (data.status === DeliveryStatus.IN_TRANSIT || data.status === DeliveryStatus.DISPATCHED) {
        await tx.order.update({
          where: { id: delivery.orderId },
          data: { status: OrderStatus.OUT_FOR_DELIVERY }
        });
      } else if (data.status === DeliveryStatus.DELIVERED) {
        await tx.order.update({
          where: { id: delivery.orderId },
          data: { status: OrderStatus.DELIVERED }
        });

        await tx.notification.create({
          data: {
            userId: delivery.order.customerId,
            title: 'Package Delivered',
            message: `Your package for Order ${delivery.order.orderNumber} has been successfully delivered.`,
            type: 'DELIVERY',
            link: `/customer/orders/${delivery.orderId}`
          }
        });
      }

      return updated;
    });
  }
}

