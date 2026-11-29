import { z } from 'zod';
import { UserRole } from '@prisma/client';

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(UserRole)
});

export const provisionStaffSchema = z.object({
  userId: z.string().uuid('Valid user ID is required'),
  staffNumber: z.string().min(2, 'Staff number is required').trim(),
  designation: z.string().min(2, 'Designation is required').trim(),
  department: z.string().default('EDC'),
  assignedUnitIds: z.array(z.string().uuid()).min(1, 'At least one business unit assignment required'),
  roleInUnit: z.string().default('STAFF')
});

export const updateStaffUnitAssignmentsSchema = z.object({
  assignedUnitIds: z.array(z.string().uuid()).min(1, 'At least one business unit required'),
  roleInUnit: z.string().default('STAFF')
});

export const updateSystemSettingSchema = z.object({
  key: z.string().min(2).trim(),
  value: z.string().trim(),
  description: z.string().optional(),
  isPublic: z.boolean().default(false)
});

