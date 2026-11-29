import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { UserRole } from '@prisma/client';

export const analyticsRouter = Router();

analyticsRouter.use(authenticate);
analyticsRouter.use(
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CENTER_ADMIN,
    UserRole.UNIT_MANAGER,
    UserRole.FINANCE_OFFICER,
    UserRole.SALES_MANAGER
  )
);

analyticsRouter.get('/overview', AnalyticsController.getOverview);
analyticsRouter.get('/revenue-by-unit', AnalyticsController.getRevenueByUnit);
analyticsRouter.get('/top-products', AnalyticsController.getTopProducts);

