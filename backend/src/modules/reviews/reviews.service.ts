import { prisma } from '../../config/prisma';
import { NotFoundError, BadRequestError } from '../../utils/errors';
import { createReviewSchema } from './reviews.schema';
import { z } from 'zod';

export class ReviewsService {
  static async createReview(customerId: string, data: z.infer<typeof createReviewSchema>) {
    if (!data.productId && !data.orderId) {
      throw new BadRequestError('Review must be linked to either a product or an order.');
    }

    return prisma.review.create({
      data: {
        customerId,
        productId: data.productId,
        orderId: data.orderId,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        isApproved: true
      },
      include: {
        customer: { select: { fullName: true } }
      }
    });
  }

  static async getProductReviews(productId: string) {
    return prisma.review.findMany({
      where: { productId, isApproved: true },
      include: {
        customer: { select: { fullName: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}

