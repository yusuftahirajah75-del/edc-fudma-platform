import { z } from 'zod';
import { ProofStatus } from '@prisma/client';

export const addProductionUpdateSchema = z.object({
  stage: z.string().min(2, 'Stage name is required').trim(),
  description: z.string().min(5, 'Description is required').trim(),
  progressPercentage: z.number().int().min(0).max(100),
  photoUrls: z.array(z.string()).default([])
});

export const submitDesignProofSchema = z.object({
  orderId: z.string().uuid().optional(),
  customRequestId: z.string().uuid().optional(),
  fileUrl: z.string().min(1, 'Proof file URL is required'),
  fileType: z.string().min(2, 'File type (e.g. image/png, pdf) is required'),
  version: z.number().int().min(1).default(1),
  notes: z.string().optional()
});

export const reviewDesignProofSchema = z.object({
  status: z.nativeEnum(ProofStatus),
  feedback: z.string().optional()
});

