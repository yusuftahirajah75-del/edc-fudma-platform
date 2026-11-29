import { Request, Response, NextFunction } from 'express';
import { PaymentsService } from './payments.service';
import { sendSuccess } from '../../utils/response';

export class PaymentsController {
  static async initialize(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await PaymentsService.initializePayment(req.user!, req.body);
      sendSuccess(res, result, 'Payment initialized successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async verify(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await PaymentsService.verifyPayment(req.params.reference, req.user);
      sendSuccess(res, result, 'Payment verified successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async submitBankTransfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await PaymentsService.submitBankTransfer(req.user!, req.body);
      sendSuccess(res, result, 'Bank transfer details submitted. Pending finance verification.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async verifyBankTransfer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await PaymentsService.verifyBankTransfer(req.user!, req.body);
      sendSuccess(res, result, 'Bank transfer verification processed.');
    } catch (error) {
      next(error);
    }
  }

  static async requestRefund(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await PaymentsService.requestRefund(req.user!, req.body);
      sendSuccess(res, result, 'Refund request submitted.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async processRefund(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await PaymentsService.processRefund(req.user!, req.body);
      sendSuccess(res, result, 'Refund processed successfully.');
    } catch (error) {
      next(error);
    }
  }
}

