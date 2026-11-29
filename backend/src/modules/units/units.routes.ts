import { Router } from 'express';
import { UnitsController } from './units.controller';
import { authenticate, requireRole, requireUnitAccess } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateUnitSchema } from './units.schema';
import { UserRole } from '@prisma/client';

export const unitsRouter = Router();

// Public storefront endpoints
unitsRouter.get('/', UnitsController.getAll);
unitsRouter.get('/:slug', UnitsController.getBySlug);
unitsRouter.get('/id/:id', UnitsController.getById);

// Staff/Admin endpoints
unitsRouter.put(
  '/:id',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  requireUnitAccess(req => req.params.id),
  validate({ body: updateUnitSchema }),
  UnitsController.update
);

unitsRouter.get(
  '/:id/staff',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  requireUnitAccess(req => req.params.id),
  UnitsController.getStaff
);

