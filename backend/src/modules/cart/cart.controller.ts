import { Request, Response, NextFunction } from 'express';
import { CartService } from './cart.service';
import { sendSuccess } from '../../utils/response';

export class CartController {
  static async getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await CartService.getOrCreateCart(req.user!.id);
      sendSuccess(res, cart, 'Shopping cart retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async addItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await CartService.addItem(req.user!.id, req.body);
      sendSuccess(res, cart, 'Item added to shopping cart.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await CartService.updateItemQuantity(req.user!.id, req.params.itemId, req.body);
      sendSuccess(res, cart, 'Cart item updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async removeItem(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await CartService.removeItem(req.user!.id, req.params.itemId);
      sendSuccess(res, cart, 'Item removed from shopping cart.');
    } catch (error) {
      next(error);
    }
  }

  static async clearCart(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await CartService.clearCart(req.user!.id);
      sendSuccess(res, cart, 'Shopping cart cleared successfully.');
    } catch (error) {
      next(error);
    }
  }
}

