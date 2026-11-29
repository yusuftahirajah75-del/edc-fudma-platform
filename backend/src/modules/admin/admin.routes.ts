import { Router } from 'express';
import { AdminController } from './admin.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  updateUserRoleSchema,
  provisionStaffSchema,
  updateStaffUnitAssignmentsSchema,
  updateSystemSettingSchema
} from './admin.schema';
import { UserRole } from '@prisma/client';

export const adminRouter = Router();

adminRouter.use(authenticate);
adminRouter.use(requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN));

adminRouter.get('/users', AdminController.getUsers);
adminRouter.put('/users/:id/role', validate({ body: updateUserRoleSchema }), AdminController.updateUserRole);

adminRouter.post('/staff', validate({ body: provisionStaffSchema }), AdminController.provisionStaff);
adminRouter.put(
  '/staff/:id/unit-assignments',
  validate({ body: updateStaffUnitAssignmentsSchema }),
  AdminController.updateStaffUnitAssignments
);

adminRouter.get('/audit-logs', AdminController.getAuditLogs);
adminRouter.get('/settings', AdminController.getSettings);
adminRouter.put('/settings', validate({ body: updateSystemSettingSchema }), AdminController.updateSetting);

