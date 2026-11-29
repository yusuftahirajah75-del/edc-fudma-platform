import { z } from 'zod';

export const createQuotationSchema = z.object({
  customRequestId: z.string().uuid().optional(),
  customerId: z.string().uuid('Customer ID is required'),
  unitId: z.string().uuid('Business unit ID is required'),
  items: z.array(
    z.object({
      description: z.string().min(2, 'Item description is required').trim(),
      quantity: z.number().int().min(1, 'Quantity must be at least 1'),
      unitPrice: z.number().min(0, 'Unit price cannot be negative')
    })
  ).min(1, 'At least one quotation line item is required'),
  deliveryFee: z.number().min(0).default(0),
  discountAmount: z.number().min(0).default(0),
  validDays: z.number().int().min(1).default(14),
  customerNote: z.string().optional(),
  termsAndConditions: z.string().optional().default('Quotation valid for stated period. Production commences upon confirmed payment.')
});

export const rejectQuotationSchema = z.object({
  rejectionReason: z.string().min(3, 'Please provide reason for rejecting this quotation')
});

