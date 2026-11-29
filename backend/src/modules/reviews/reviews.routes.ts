import { Router } from 'express';
import { ReviewsController } from './reviews.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createReviewSchema } from './reviews.schema';

export const reviewsRouter = Router();

reviewsRouter.get('/product/:productId', ReviewsController.getByProduct);
reviewsRouter.post('/', authenticate, validate({ body: createReviewSchema }), ReviewsController.create);

