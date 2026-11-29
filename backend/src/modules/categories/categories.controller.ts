import { Request, Response, NextFunction } from 'express';
import { CategoriesService } from './categories.service';
import { sendSuccess } from '../../utils/response';

export class CategoriesController {
  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unitId = req.query.unitId as string | undefined;
      const categories = await CategoriesService.getCategories(unitId);
      sendSuccess(res, categories, 'Categories retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await CategoriesService.getCategoryById(req.params.id);
      sendSuccess(res, category, 'Category details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await CategoriesService.createCategory(req.body);
      sendSuccess(res, category, 'Category created successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await CategoriesService.updateCategory(req.params.id, req.body);
      sendSuccess(res, updated, 'Category updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await CategoriesService.deleteCategory(req.params.id);
      sendSuccess(res, null, 'Category archived successfully.');
    } catch (error) {
      next(error);
    }
  }
}

