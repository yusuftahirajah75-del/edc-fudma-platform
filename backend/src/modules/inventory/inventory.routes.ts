import { Router } from 'express';
import { InventoryController } from './inventory.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateInventorySchema } from './inventory.schema';
import { UserRole } from '@prisma/client';

export const inventoryRouter = Router();

inventoryRouter.get(
  '/',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER, UserRole.SALES_MANAGER),
  InventoryController.getAll
);

inventoryRouter.put(
  '/:productId',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: updateInventorySchema }),
  InventoryController.update
);

