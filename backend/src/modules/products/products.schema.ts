import { z } from 'zod';
import { PublicationStatus } from '@prisma/client';

export const createProductSchema = z.object({
  unitId: z.string().uuid('Valid business unit ID is required'),
  categoryId: z.string().uuid().optional(),
  name: z.string().min(2, 'Product name must be at least 2 characters').trim(),
  slug: z.string().min(2).trim(),
  sku: z.string().min(2).trim(),
  description: z.string().min(5, 'Detailed description is required'),
  basePrice: z.number().min(0, 'Base price cannot be negative'),
  discountPrice: z.number().min(0).optional(),
  isQuotationOnly: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  preparationTimeDays: z.number().int().min(0).default(0),
  customizationInstructions: z.string().optional(),
  publicationStatus: z.nativeEnum(PublicationStatus).default(PublicationStatus.PUBLISHED),
  initialStock: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5)
});

export const updateProductSchema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().min(2).optional(),
  description: z.string().min(5).optional(),
  basePrice: z.number().min(0).optional(),
  discountPrice: z.number().min(0).nullable().optional(),
  isQuotationOnly: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  preparationTimeDays: z.number().int().min(0).optional(),
  customizationInstructions: z.string().optional(),
  publicationStatus: z.nativeEnum(PublicationStatus).optional()
});

export const createProductVariantSchema = z.object({
  sku: z.string().min(2).trim(),
  name: z.string().min(2).trim(),
  size: z.string().optional(),
  color: z.string().optional(),
  material: z.string().optional(),
  additionalPrice: z.number().min(0).default(0),
  isAvailable: z.boolean().default(true)
});

export const addProductImageSchema = z.object({
  url: z.string().url('Valid image URL is required'),
  altText: z.string().optional(),
  isPrimary: z.boolean().default(false),
  sortOrder: z.number().int().default(0)
});

