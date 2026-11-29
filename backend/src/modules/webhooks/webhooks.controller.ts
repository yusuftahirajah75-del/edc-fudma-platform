import { Request, Response, NextFunction } from 'express';
import { WebhooksService } from './webhooks.service';
import { sendSuccess } from '../../utils/response';

export class WebhooksController {
  static async handlePaystack(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const signature = (req.headers['x-paystack-signature'] as string) || '';
      const rawBody = (req as any).rawBody || JSON.stringify(req.body);
      const result = await WebhooksService.handlePaystackEvent(req.body, signature, rawBody);
      sendSuccess(res, result, 'Webhook event received.');
    } catch (error) {
      next(error);
    }
  }
}

