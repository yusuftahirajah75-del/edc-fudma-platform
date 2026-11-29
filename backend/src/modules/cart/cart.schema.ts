import { z } from 'zod';

export const addToCartSchema = z.object({
  productId: z.string().uuid('Valid product ID is required'),
  variantId: z.string().uuid().optional(),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').default(1),
  customizationNotes: z.string().optional()
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  customizationNotes: z.string().optional()
});

