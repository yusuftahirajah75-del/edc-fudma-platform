import { z } from 'zod';
import { CustomRequestStatus } from '@prisma/client';

export const createCustomRequestSchema = z.object({
  unitId: z.string().uuid('Valid EDC business unit ID is required'),
  requestType: z.string().min(2, 'Request type identifier is required'), // e.g. TAILORING_CUSTOM, BAKERY_CAKE, PRINTING_BANNER, etc.
  title: z.string().min(3, 'Title is required').trim(),
  description: z.string().min(10, 'Please provide detailed specifications').trim(),
  quantity: z.number().int().min(1).default(1),
  specifications: z.record(z.any()).refine(val => Object.keys(val).length > 0, {
    message: 'Structured unit specifications are required'
  }),
  preferredCompletionDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/).optional()),
  referenceImageUrls: z.array(z.string()).default([])
});

export const reviewCustomRequestSchema = z.object({
  status: z.nativeEnum(CustomRequestStatus),
  staffNotes: z.string().min(3, 'Staff notes required')
});

