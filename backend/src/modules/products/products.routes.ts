import { Router } from 'express';
import { ProductsController } from './products.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createProductSchema,
  updateProductSchema,
  createProductVariantSchema,
  addProductImageSchema
} from './products.schema';
import { UserRole } from '@prisma/client';

export const productsRouter = Router();

// Public Catalog Queries
productsRouter.get('/', ProductsController.getAll);
productsRouter.get('/slug/:slug', ProductsController.getBySlug);
productsRouter.get('/id/:id', ProductsController.getById);

// Staff/Admin Management
productsRouter.post(
  '/',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: createProductSchema }),
  ProductsController.create
);

productsRouter.put(
  '/:id',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: updateProductSchema }),
  ProductsController.update
);

productsRouter.delete(
  '/:id',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  ProductsController.delete
);

productsRouter.post(
  '/:id/variants',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: createProductVariantSchema }),
  ProductsController.addVariant
);

productsRouter.post(
  '/:id/images',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: addProductImageSchema }),
  ProductsController.addImage
);

productsRouter.delete(
  '/:id/images/:imageId',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  ProductsController.deleteImage
);

productsRouter.put(
  '/:id/images/:imageId/primary',
  authenticate,
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  ProductsController.setPrimaryImage
);


