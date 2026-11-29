import { z } from 'zod';

export const updateUnitSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().min(10).optional(),
  slogan: z.string().optional(),
  iconUrl: z.string().url().optional().or(z.literal('')),
  bannerUrl: z.string().url().optional().or(z.literal('')),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  locationDetails: z.string().optional(),
  supportsAppointments: z.boolean().optional(),
  supportsCustomOrders: z.boolean().optional(),
  supportsStandardProducts: z.boolean().optional(),
  isActive: z.boolean().optional()
});

