import { Request, Response, NextFunction } from 'express';
import { QuotationsService } from './quotations.service';
import { sendSuccess } from '../../utils/response';

export class QuotationsController {
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const quotation = await QuotationsService.createQuotation(req.user!, req.body);
      sendSuccess(res, quotation, 'Quotation issued successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unitId = req.query.unitId as string | undefined;
      const status = req.query.status as any;
      const quotations = await QuotationsService.getQuotations(req.user!, unitId, status);
      sendSuccess(res, quotations, 'Quotations retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const quotation = await QuotationsService.getQuotationById(req.params.id, req.user!);
      sendSuccess(res, quotation, 'Quotation details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async accept(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await QuotationsService.acceptQuotation(req.params.id, req.user!);
      sendSuccess(res, result, 'Quotation accepted. Order created successfully and awaiting payment.', 200);
    } catch (error) {
      next(error);
    }
  }

  static async reject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const quotation = await QuotationsService.rejectQuotation(req.params.id, req.user!, req.body);
      sendSuccess(res, quotation, 'Quotation rejected.');
    } catch (error) {
      next(error);
    }
  }
}

