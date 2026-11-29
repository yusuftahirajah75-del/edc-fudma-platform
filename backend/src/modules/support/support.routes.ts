import { Router } from 'express';
import { SupportController } from './support.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createTicketSchema, addTicketMessageSchema, updateTicketStatusSchema } from './support.schema';
import { UserRole } from '@prisma/client';

export const supportRouter = Router();

supportRouter.use(authenticate);

supportRouter.post('/tickets', validate({ body: createTicketSchema }), SupportController.create);
supportRouter.get('/tickets', SupportController.getAll);
supportRouter.get('/tickets/:id', SupportController.getById);
supportRouter.post('/tickets/:id/messages', validate({ body: addTicketMessageSchema }), SupportController.addMessage);

supportRouter.put(
  '/tickets/:id/status',
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.CUSTOMER_SUPPORT),
  validate({ body: updateTicketStatusSchema }),
  SupportController.updateStatus
);

