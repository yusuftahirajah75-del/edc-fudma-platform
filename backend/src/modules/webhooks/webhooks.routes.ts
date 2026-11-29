import { Router } from 'express';
import { WebhooksController } from './webhooks.controller';

export const webhooksRouter = Router();

webhooksRouter.post('/paystack', WebhooksController.handlePaystack);

