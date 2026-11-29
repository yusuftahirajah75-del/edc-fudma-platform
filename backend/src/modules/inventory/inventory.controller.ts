import { Request, Response, NextFunction } from 'express';
import { InventoryService } from './inventory.service';
import { sendSuccess } from '../../utils/response';

export class InventoryController {
  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unitId = req.query.unitId as string | undefined;
      const lowStockOnly = req.query.lowStock === 'true';
      const items = await InventoryService.getInventoryList(unitId, lowStockOnly);
      sendSuccess(res, items, 'Inventory records retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await InventoryService.updateStock(req.params.productId, req.body, req.user!.id);
      sendSuccess(res, updated, 'Inventory updated successfully.');
    } catch (error) {
      next(error);
    }
  }
}

