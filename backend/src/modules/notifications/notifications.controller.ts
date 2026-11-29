import { Request, Response, NextFunction } from 'express';
import { NotificationsService } from './notifications.service';
import { sendSuccess } from '../../utils/response';

export class NotificationsController {
  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await NotificationsService.getUserNotifications(req.user!.id);
      sendSuccess(res, result, 'Notifications retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await NotificationsService.markAsRead(req.params.id, req.user!.id);
      sendSuccess(res, null, 'Notification marked as read.');
    } catch (error) {
      next(error);
    }
  }

  static async markAllRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await NotificationsService.markAllAsRead(req.user!.id);
      sendSuccess(res, null, 'All notifications marked as read.');
    } catch (error) {
      next(error);
    }
  }
}

