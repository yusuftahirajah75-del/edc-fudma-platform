import { Router } from 'express';
import { DeliveriesController } from './deliveries.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateDeliveryStatusSchema } from './deliveries.schema';
import { UserRole } from '@prisma/client';

export const deliveriesRouter = Router();

// Public delivery tracking by code
deliveriesRouter.get('/track/:trackingCode', DeliveriesController.track);

// Staff updates delivery status
deliveriesRouter.put(
  '/:id/status',
  authenticate,
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CENTER_ADMIN,
    UserRole.UNIT_MANAGER,
    UserRole.PRODUCTION_STAFF,
    UserRole.SALES_MANAGER
  ),
  validate({ body: updateDeliveryStatusSchema }),
  DeliveriesController.updateStatus
);

