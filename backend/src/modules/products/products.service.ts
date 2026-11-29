import { prisma } from '../../config/prisma';
import { NotFoundError, ConflictError } from '../../utils/errors';
import { z } from 'zod';
import {
  createProductSchema,
  updateProductSchema,
  createProductVariantSchema,
  addProductImageSchema
} from './products.schema';
import { Prisma, PublicationStatus } from '@prisma/client';

export interface ProductQueryParams {
  unitId?: string;
  unitSlug?: string;
  categoryId?: string;
  categorySlug?: string;
  q?: string;
  isQuotationOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price_asc' | 'price_desc' | 'newest';
  page?: number;
  limit?: number;
  status?: PublicationStatus;
}

export class ProductsService {
  static async getProducts(params: ProductQueryParams) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      publicationStatus: params.status || PublicationStatus.PUBLISHED,
      ...(params.unitId && { unitId: params.unitId }),
      ...(params.unitSlug && { unit: { slug: params.unitSlug } }),
      ...(params.categoryId && { categoryId: params.categoryId }),
      ...(params.categorySlug && { category: { slug: params.categorySlug } }),
      ...(params.isQuotationOnly !== undefined && { isQuotationOnly: params.isQuotationOnly }),
      ...(params.minPrice !== undefined && { basePrice: { gte: params.minPrice } }),
      ...(params.maxPrice !== undefined && { basePrice: { lte: params.maxPrice } }),
      ...(params.q && {
        OR: [
          { name: { contains: params.q, mode: 'insensitive' } },
          { description: { contains: params.q, mode: 'insensitive' } },
          { sku: { contains: params.q, mode: 'insensitive' } }
        ]
      })
    };

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (params.sortBy === 'price_asc') {
      orderBy = { basePrice: 'asc' };
    } else if (params.sortBy === 'price_desc') {
      orderBy = { basePrice: 'desc' };
    } else if (params.sortBy === 'newest') {
      orderBy = { createdAt: 'desc' };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          unit: { select: { id: true, name: true, code: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: 'asc' } },
          variants: { where: { isAvailable: true } },
          inventory: { select: { quantityOnHand: true, reservedQuantity: true, isTracked: true } }
        }
      }),
      prisma.product.count({ where })
    ]);

    return {
      products,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static async getProductBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        unit: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
        inventory: true,
        reviews: {
          where: { isApproved: true },
          include: { customer: { select: { fullName: true } } },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!product) {
      throw new NotFoundError(`Product with slug '${slug}' not found.`);
    }

    return product;
  }

  static async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        unit: true,
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
        inventory: true
      }
    });

    if (!product) {
      throw new NotFoundError(`Product with ID '${id}' not found.`);
    }

    return product;
  }

  static async createProduct(data: z.infer<typeof createProductSchema>, actorId: string) {
    const [existingSlug, existingSku] = await Promise.all([
      prisma.product.findUnique({ where: { slug: data.slug } }),
      prisma.product.findUnique({ where: { sku: data.sku } })
    ]);

    if (existingSlug) {
      throw new ConflictError(`Product with slug '${data.slug}' already exists.`);
    }
    if (existingSku) {
      throw new ConflictError(`Product with SKU '${data.sku}' already exists.`);
    }

    return prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          unitId: data.unitId,
          categoryId: data.categoryId,
          name: data.name,
          slug: data.slug,
          sku: data.sku,
          description: data.description,
          basePrice: data.basePrice,
          discountPrice: data.discountPrice,
          isQuotationOnly: data.isQuotationOnly,
          isAvailable: data.isAvailable,
          isFeatured: data.isFeatured,
          preparationTimeDays: data.preparationTimeDays,
          customizationInstructions: data.customizationInstructions,
          publicationStatus: data.publicationStatus,
          inventory: {
            create: {
              quantityOnHand: data.initialStock,
              lowStockThreshold: data.lowStockThreshold
            }
          }
        },
        include: {
          unit: true,
          category: true,
          inventory: true
        }
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'PRODUCT_CREATED',
          entityType: 'Product',
          entityId: product.id,
          details: { name: product.name, sku: product.sku, basePrice: data.basePrice }
        }
      });

      return product;
    });
  }

  static async updateProduct(id: string, data: z.infer<typeof updateProductSchema>, actorId: string) {
    const existing = await this.getProductById(id);

    return prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id },
        data: {
          categoryId: data.categoryId,
          name: data.name,
          description: data.description,
          basePrice: data.basePrice,
          discountPrice: data.discountPrice,
          isQuotationOnly: data.isQuotationOnly,
          isAvailable: data.isAvailable,
          isFeatured: data.isFeatured,
          preparationTimeDays: data.preparationTimeDays,
          customizationInstructions: data.customizationInstructions,
          publicationStatus: data.publicationStatus
        },
        include: {
          unit: true,
          category: true,
          inventory: true
        }
      });

      if (data.basePrice !== undefined && Number(data.basePrice) !== Number(existing.basePrice)) {
        await tx.auditLog.create({
          data: {
            userId: actorId,
            action: 'PRODUCT_PRICE_CHANGED',
            entityType: 'Product',
            entityId: id,
            details: {
              previousPrice: Number(existing.basePrice),
              newPrice: Number(data.basePrice)
            }
          }
        });
      }

      return updated;
    });
  }

  static async deleteProduct(id: string, actorId: string) {
    await this.getProductById(id);
    return prisma.$transaction(async (tx) => {
      const archived = await tx.product.update({
        where: { id },
        data: { publicationStatus: PublicationStatus.ARCHIVED, isAvailable: false }
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'PRODUCT_ARCHIVED',
          entityType: 'Product',
          entityId: id,
          details: { publicationStatus: 'ARCHIVED' }
        }
      });

      return archived;
    });
  }

  static async addVariant(productId: string, data: z.infer<typeof createProductVariantSchema>) {
    await this.getProductById(productId);

    const existingSku = await prisma.productVariant.findUnique({
      where: { sku: data.sku }
    });
    if (existingSku) {
      throw new ConflictError(`Variant SKU '${data.sku}' already exists.`);
    }

    return prisma.productVariant.create({
      data: {
        productId,
        ...data
      }
    });
  }

  static async addImage(productId: string, data: z.infer<typeof addProductImageSchema>) {
    await this.getProductById(productId);

    if (data.isPrimary) {
      await prisma.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false }
      });
    }

    return prisma.productImage.create({
      data: {
        productId,
        ...data
      }
    });
  }

  static async deleteImage(productId: string, imageId: string) {
    await this.getProductById(productId);
    const img = await prisma.productImage.findFirst({
      where: { id: imageId, productId }
    });
    if (!img) {
      throw new NotFoundError('Product image not found');
    }
    await prisma.productImage.delete({ where: { id: imageId } });
    if (img.isPrimary) {
      const remaining = await prisma.productImage.findFirst({
        where: { productId },
        orderBy: { sortOrder: 'asc' }
      });
      if (remaining) {
        await prisma.productImage.update({
          where: { id: remaining.id },
          data: { isPrimary: true }
        });
      }
    }
    return { success: true };
  }

  static async setPrimaryImage(productId: string, imageId: string) {
    await this.getProductById(productId);
    const img = await prisma.productImage.findFirst({
      where: { id: imageId, productId }
    });
    if (!img) {
      throw new NotFoundError('Product image not found');
    }
    await prisma.productImage.updateMany({
      where: { productId },
      data: { isPrimary: false }
    });
    return prisma.productImage.update({
      where: { id: imageId },
      data: { isPrimary: true }
    });
  }
}

