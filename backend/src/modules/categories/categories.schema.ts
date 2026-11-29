import { z } from 'zod';

export const createCategorySchema = z.object({
  unitId: z.string().uuid('Valid unit ID is required'),
  name: z.string().min(2, 'Name must be at least 2 characters').trim(),
  slug: z.string().min(2).trim(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  sortOrder: z.number().int().default(0)
});

export const updateCategorySchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional()
});

