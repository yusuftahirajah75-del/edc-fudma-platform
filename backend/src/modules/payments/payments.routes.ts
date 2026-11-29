import { Router } from 'express';
import { PaymentsController } from './payments.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  initializePaymentSchema,
  submitBankTransferSchema,
  verifyBankTransferSchema,
  requestRefundSchema,
  processRefundSchema
} from './payments.schema';
import { UserRole } from '@prisma/client';

export const paymentsRouter = Router();

// Public verification callback endpoint
paymentsRouter.get('/verify/:reference', PaymentsController.verify);
paymentsRouter.post('/verify/:reference', PaymentsController.verify);

// Authenticated routes
paymentsRouter.use(authenticate);

paymentsRouter.post('/initialize', validate({ body: initializePaymentSchema }), PaymentsController.initialize);
paymentsRouter.post('/bank-transfer', validate({ body: submitBankTransferSchema }), PaymentsController.submitBankTransfer);

// Finance Officer Endpoints
paymentsRouter.put(
  '/bank-transfer/verify',
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.FINANCE_OFFICER),
  validate({ body: verifyBankTransferSchema }),
  PaymentsController.verifyBankTransfer
);

paymentsRouter.post('/refunds/request', validate({ body: requestRefundSchema }), PaymentsController.requestRefund);

paymentsRouter.put(
  '/refunds/process',
  requireRole(UserRole.SUPER_ADMIN, UserRole.CENTER_ADMIN, UserRole.FINANCE_OFFICER),
  validate({ body: processRefundSchema }),
  PaymentsController.processRefund
);

