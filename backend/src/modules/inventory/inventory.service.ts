import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';
import { z } from 'zod';
import { updateInventorySchema } from './inventory.schema';

export class InventoryService {
  static async getInventoryList(unitId?: string, lowStockOnly = false) {
    const where: any = {
      product: {
        ...(unitId && { unitId }),
        publicationStatus: 'PUBLISHED'
      }
    };

    const inventories = await prisma.inventory.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            basePrice: true,
            unit: { select: { id: true, name: true, code: true } }
          }
        }
      },
      orderBy: { quantityOnHand: 'asc' }
    });

    if (lowStockOnly) {
      return inventories.filter(inv => inv.quantityOnHand <= inv.lowStockThreshold);
    }

    return inventories;
  }

  static async updateStock(productId: string, data: z.infer<typeof updateInventorySchema>, actorId: string) {
    const existing = await prisma.inventory.findUnique({
      where: { productId },
      include: { product: true }
    });

    if (!existing) {
      throw new NotFoundError(`Inventory record for product '${productId}' not found.`);
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.inventory.update({
        where: { productId },
        data: {
          ...(data.quantityOnHand !== undefined && { quantityOnHand: data.quantityOnHand }),
          ...(data.reservedQuantity !== undefined && { reservedQuantity: data.reservedQuantity }),
          ...(data.lowStockThreshold !== undefined && { lowStockThreshold: data.lowStockThreshold }),
          ...(data.isTracked !== undefined && { isTracked: data.isTracked })
        },
        include: { product: true }
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'INVENTORY_ADJUSTED',
          entityType: 'Inventory',
          entityId: existing.id,
          details: {
            productId,
            productName: existing.product.name,
            previousQuantity: existing.quantityOnHand,
            newQuantity: data.quantityOnHand ?? existing.quantityOnHand,
            reason: data.adjustmentReason
          }
        }
      });

      return updated;
    });
  }
}

