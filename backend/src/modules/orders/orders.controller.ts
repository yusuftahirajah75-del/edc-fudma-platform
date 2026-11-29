import { Request, Response, NextFunction } from 'express';
import { OrdersService } from './orders.service';
import { sendSuccess } from '../../utils/response';

export class OrdersController {
  static async checkout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await OrdersService.checkoutFromCart(req.user!, req.body);
      sendSuccess(res, order, 'Order created successfully. Please complete payment.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unitId = req.query.unitId as string | undefined;
      const status = req.query.status as any;
      const search = req.query.search as string | undefined;
      const orders = await OrdersService.getOrders(req.user!, { unitId, status, search });
      sendSuccess(res, orders, 'Orders retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await OrdersService.getOrderById(req.params.id, req.user!);
      sendSuccess(res, order, 'Order retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async track(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tracking = await OrdersService.trackOrderByNumber(req.params.orderNumber);
      sendSuccess(res, tracking, 'Order tracking data retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await OrdersService.updateOrderStatus(req.params.id, req.user!, req.body);
      sendSuccess(res, updated, 'Order status transitioned successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async assignStaff(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const assignment = await OrdersService.assignStaff(req.params.id, req.user!, req.body);
      sendSuccess(res, assignment, 'Staff assigned to order successfully.', 201);
    } catch (error) {
      next(error);
    }
  }
}

