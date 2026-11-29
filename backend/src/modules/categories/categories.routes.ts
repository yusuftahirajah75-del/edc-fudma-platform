import { Router } from 'express';
import { CategoriesController } from './categories.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createCategorySchema, updateCategorySchema } from './categories.schema';
import { UserRole } from '@prisma/client';

export const categoriesRouter = Router();

categoriesRouter.get('/', CategoriesController.getAll);
categoriesRouter.get('/:id', CategoriesController.getById);

categoriesRouter.post(
  '/',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: createCategorySchema }),
  CategoriesController.create
);

categoriesRouter.put(
  '/:id',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: updateCategorySchema }),
  CategoriesController.update
);

categoriesRouter.delete(
  '/:id',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  CategoriesController.delete
);

