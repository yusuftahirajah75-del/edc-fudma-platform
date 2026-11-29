import { Router } from 'express';
import { CustomRequestsController } from './customRequests.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createCustomRequestSchema, reviewCustomRequestSchema } from './customRequests.schema';
import { UserRole } from '@prisma/client';

export const customRequestsRouter = Router();

customRequestsRouter.use(authenticate);

customRequestsRouter.post('/', validate({ body: createCustomRequestSchema }), CustomRequestsController.create);
customRequestsRouter.get('/', CustomRequestsController.getAll);
customRequestsRouter.get('/:id', CustomRequestsController.getById);

customRequestsRouter.put(
  '/:id/review',
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER, UserRole.PRODUCTION_STAFF, UserRole.SALES_MANAGER),
  validate({ body: reviewCustomRequestSchema }),
  CustomRequestsController.review
);

