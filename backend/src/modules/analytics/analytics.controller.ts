import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';
import { sendSuccess } from '../../utils/response';

export class AnalyticsController {
  static async getOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const overview = await AnalyticsService.getOverviewMetrics();
      sendSuccess(res, overview, 'Operational and financial analytics retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async getRevenueByUnit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const revenue = await AnalyticsService.getRevenueByUnit();
      sendSuccess(res, revenue, 'Revenue by unit retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getTopProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const products = await AnalyticsService.getTopProducts(limit);
      sendSuccess(res, products, 'Top performing products retrieved.');
    } catch (error) {
      next(error);
    }
  }
}

