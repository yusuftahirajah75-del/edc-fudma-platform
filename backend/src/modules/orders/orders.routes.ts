import { Router } from 'express';
import { OrdersController } from './orders.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { orderLimiter } from '../../middleware/rateLimiter';
import { checkoutSchema, updateOrderStatusSchema, assignOrderStaffSchema } from './orders.schema';
import { UserRole } from '@prisma/client';

export const ordersRouter = Router();

// Public / Guest tracking
ordersRouter.get('/track/:orderNumber', OrdersController.track);

// Authenticated Routes
ordersRouter.use(authenticate);

ordersRouter.post('/checkout', orderLimiter, validate({ body: checkoutSchema }), OrdersController.checkout);
ordersRouter.get('/', OrdersController.getAll);
ordersRouter.get('/:id', OrdersController.getById);

ordersRouter.put(
  '/:id/status',
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CENTER_ADMIN,
    UserRole.UNIT_MANAGER,
    UserRole.SALES_MANAGER,
    UserRole.FINANCE_OFFICER,
    UserRole.PRODUCTION_STAFF
  ),
  validate({ body: updateOrderStatusSchema }),
  OrdersController.updateStatus
);

ordersRouter.post(
  '/:id/assign',
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.UNIT_MANAGER),
  validate({ body: assignOrderStaffSchema }),
  OrdersController.assignStaff
);

