import { Request, Response, NextFunction } from 'express';
import { ProductsService } from './products.service';
import { sendSuccess } from '../../utils/response';

export class ProductsController {
  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { products, meta } = await ProductsService.getProducts({
        unitId: req.query.unitId as string,
        unitSlug: req.query.unitSlug as string,
        categoryId: req.query.categoryId as string,
        categorySlug: req.query.categorySlug as string,
        q: req.query.q as string,
        isQuotationOnly: req.query.isQuotationOnly !== undefined ? req.query.isQuotationOnly === 'true' : undefined,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        sortBy: req.query.sortBy as any,
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined
      });

      sendSuccess(res, products, 'Products retrieved successfully.', 200, meta);
    } catch (error) {
      next(error);
    }
  }

  static async getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await ProductsService.getProductBySlug(req.params.slug);
      sendSuccess(res, product, 'Product details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await ProductsService.getProductById(req.params.id);
      sendSuccess(res, product, 'Product retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await ProductsService.createProduct(req.body, req.user!.id);
      sendSuccess(res, product, 'Product created successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await ProductsService.updateProduct(req.params.id, req.body, req.user!.id);
      sendSuccess(res, updated, 'Product updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await ProductsService.deleteProduct(req.params.id, req.user!.id);
      sendSuccess(res, null, 'Product archived successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async addVariant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const variant = await ProductsService.addVariant(req.params.id, req.body);
      sendSuccess(res, variant, 'Product variant added successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async addImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const image = await ProductsService.addImage(req.params.id, req.body);
      sendSuccess(res, image, 'Product image added successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async deleteImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await ProductsService.deleteImage(req.params.id, req.params.imageId);
      sendSuccess(res, null, 'Product image deleted successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async setPrimaryImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await ProductsService.setPrimaryImage(req.params.id, req.params.imageId);
      sendSuccess(res, updated, 'Primary image updated successfully.');
    } catch (error) {
      next(error);
    }
  }
}

