import { Router } from 'express';
import { NotificationsController } from './notifications.controller';
import { authenticate } from '../../middleware/auth';

export const notificationsRouter = Router();

notificationsRouter.use(authenticate);

notificationsRouter.get('/', NotificationsController.getAll);
notificationsRouter.put('/:id/read', NotificationsController.markRead);
notificationsRouter.put('/read-all', NotificationsController.markAllRead);

