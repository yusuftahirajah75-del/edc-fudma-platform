import { Request, Response, NextFunction } from 'express';
import { ReviewsService } from './reviews.service';
import { sendSuccess } from '../../utils/response';

export class ReviewsController {
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const review = await ReviewsService.createReview(req.user!.id, req.body);
      sendSuccess(res, review, 'Review submitted successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getByProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const reviews = await ReviewsService.getProductReviews(req.params.productId);
      sendSuccess(res, reviews, 'Product reviews retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }
}

