import { Request, Response, NextFunction } from 'express';
import { CustomRequestsService } from './customRequests.service';
import { sendSuccess } from '../../utils/response';

export class CustomRequestsController {
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await CustomRequestsService.createCustomRequest(req.user!.id, req.body);
      sendSuccess(res, result, 'Custom order request submitted successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unitId = req.query.unitId as string | undefined;
      const status = req.query.status as any;
      const list = await CustomRequestsService.getCustomRequests(req.user!, unitId, status);
      sendSuccess(res, list, 'Custom order requests retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const item = await CustomRequestsService.getCustomRequestById(req.params.id, req.user!);
      sendSuccess(res, item, 'Custom order request retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async review(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await CustomRequestsService.reviewCustomRequest(req.params.id, req.user!, req.body);
      sendSuccess(res, result, 'Custom order request reviewed successfully.');
    } catch (error) {
      next(error);
    }
  }
}

