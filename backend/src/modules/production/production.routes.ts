import { Router } from 'express';
import { ProductionController } from './production.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { addProductionUpdateSchema, submitDesignProofSchema, reviewDesignProofSchema } from './production.schema';
import { UserRole } from '@prisma/client';

export const productionRouter = Router();

productionRouter.use(authenticate);

// Staff logs production updates
productionRouter.post(
  '/:orderId/updates',
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CENTER_ADMIN,
    UserRole.UNIT_MANAGER,
    UserRole.PRODUCTION_STAFF
  ),
  validate({ body: addProductionUpdateSchema }),
  ProductionController.addUpdate
);

// Staff uploads design proofs (e.g. Printing Unit)
productionRouter.post(
  '/proofs',
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CENTER_ADMIN,
    UserRole.UNIT_MANAGER,
    UserRole.PRODUCTION_STAFF
  ),
  validate({ body: submitDesignProofSchema }),
  ProductionController.submitProof
);

// Customer or Admin reviews design proof
productionRouter.put(
  '/proofs/:proofId/review',
  validate({ body: reviewDesignProofSchema }),
  ProductionController.reviewProof
);

