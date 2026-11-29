import { z } from 'zod';
import { FulfillmentType, OrderStatus } from '@prisma/client';

export const checkoutSchema = z.object({
  fulfillmentType: z.nativeEnum(FulfillmentType).default(FulfillmentType.PICKUP),
  deliveryDetails: z.object({
    recipientName: z.string().min(2).trim(),
    recipientPhone: z.string().min(7).trim(),
    address: z.string().min(3).trim(),
    campusLocation: z.string().optional()
  }).optional(),
  specialInstructions: z.string().optional()
});

export const updateOrderStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  reason: z.string().optional().default('Status updated via Admin Console'),
  customerMessage: z.string().optional()
});

export const assignOrderStaffSchema = z.object({
  staffId: z.string().uuid('Valid staff User ID is required'),
  roleInOrder: z.string().min(2, 'Role in order (e.g. TAILOR, BAKER, PRINTER) is required'),
  notes: z.string().optional()
});

