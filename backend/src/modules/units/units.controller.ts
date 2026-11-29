import { Request, Response, NextFunction } from 'express';
import { UnitsService } from './units.service';
import { sendSuccess } from '../../utils/response';

export class UnitsController {
  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const units = await UnitsService.getAllUnits();
      sendSuccess(res, units, 'EDC business units retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unit = await UnitsService.getUnitBySlug(req.params.slug);
      sendSuccess(res, unit, 'Business unit storefront retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unit = await UnitsService.getUnitById(req.params.id);
      sendSuccess(res, unit, 'Business unit details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await UnitsService.updateUnit(req.params.id, req.body);
      sendSuccess(res, updated, 'Business unit updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getStaff(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const staff = await UnitsService.getUnitStaff(req.params.id);
      sendSuccess(res, staff, 'Unit staff retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }
}

