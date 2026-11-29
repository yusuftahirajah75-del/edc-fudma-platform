import { z } from 'zod';
import { AppointmentStatus } from '@prisma/client';

export const createAppointmentSchema = z.object({
  unitId: z.string().uuid('Valid EDC business unit ID is required'),
  serviceType: z.string().min(2, 'Service type is required'), // e.g. "PASSPORT_PHOTO", "HAIR_STYLING", "TAILORING_MEASUREMENT"
  scheduledAt: z.string().datetime({ message: 'Valid ISO datetime required' }),
  durationMinutes: z.number().int().min(10).default(30),
  notes: z.string().optional()
});

export const updateAppointmentStatusSchema = z.object({
  status: z.nativeEnum(AppointmentStatus),
  staffNotes: z.string().optional()
});

