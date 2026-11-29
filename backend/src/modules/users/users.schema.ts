import { z } from 'zod';
import { CustomerType } from '@prisma/client';

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phoneNumber: z.string().optional(),
  customerProfile: z.object({
    customerType: z.nativeEnum(CustomerType).optional(),
    matricOrRegNumber: z.string().optional(),
    department: z.string().optional(),
    faculty: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional()
  }).optional()
});

