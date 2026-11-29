import { Request, Response, NextFunction } from 'express';
import { DeliveriesService } from './deliveries.service';
import { sendSuccess } from '../../utils/response';

export class DeliveriesController {
  static async track(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const delivery = await DeliveriesService.trackByCode(req.params.trackingCode);
      sendSuccess(res, delivery, 'Delivery tracking information retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await DeliveriesService.updateDeliveryStatus(req.params.id, req.body);
      sendSuccess(res, updated, 'Delivery status updated successfully.');
    } catch (error) {
      next(error);
    }
  }
}

