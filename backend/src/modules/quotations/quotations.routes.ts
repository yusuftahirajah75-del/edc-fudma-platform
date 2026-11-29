import { Router } from 'express';
import { QuotationsController } from './quotations.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createQuotationSchema, rejectQuotationSchema } from './quotations.schema';
import { UserRole } from '@prisma/client';

export const quotationsRouter = Router();

quotationsRouter.use(authenticate);

quotationsRouter.get('/', QuotationsController.getAll);
quotationsRouter.get('/:id', QuotationsController.getById);

quotationsRouter.post(
  '/',
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER, UserRole.SALES_MANAGER),
  validate({ body: createQuotationSchema }),
  QuotationsController.create
);

quotationsRouter.post('/:id/accept', QuotationsController.accept);
quotationsRouter.post('/:id/reject', validate({ body: rejectQuotationSchema }), QuotationsController.reject);

