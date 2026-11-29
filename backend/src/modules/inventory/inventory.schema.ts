import { z } from 'zod';

export const updateInventorySchema = z.object({
  quantityOnHand: z.number().int().min(0, 'Quantity on hand cannot be negative').optional(),
  reservedQuantity: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  isTracked: z.boolean().optional(),
  adjustmentReason: z.string().min(3, 'Audit reason for stock adjustment is required')
});

