import { Request, Response, NextFunction } from 'express';
import { ProductionService } from './production.service';
import { sendSuccess } from '../../utils/response';

export class ProductionController {
  static async addUpdate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await ProductionService.addProductionUpdate(req.params.orderId, req.user!, req.body);
      sendSuccess(res, result, 'Production update logged successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async submitProof(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const proof = await ProductionService.submitDesignProof(req.user!, req.body);
      sendSuccess(res, proof, 'Design proof submitted.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async reviewProof(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const reviewed = await ProductionService.reviewDesignProof(req.params.proofId, req.user!, req.body);
      sendSuccess(res, reviewed, 'Design proof review submitted.');
    } catch (error) {
      next(error);
    }
  }
}

