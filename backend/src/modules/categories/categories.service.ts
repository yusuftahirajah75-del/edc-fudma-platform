import { prisma } from '../../config/prisma';
import { NotFoundError, ConflictError } from '../../utils/errors';
import { z } from 'zod';
import { createCategorySchema, updateCategorySchema } from './categories.schema';

export class CategoriesService {
  static async getCategories(unitId?: string) {
    return prisma.category.findMany({
      where: {
        isActive: true,
        ...(unitId && { unitId })
      },
      include: {
        unit: {
          select: { id: true, name: true, code: true, slug: true }
        },
        _count: {
          select: { products: true }
        }
      },
      orderBy: { sortOrder: 'asc' }
    });
  }

  static async getCategoryById(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        unit: true,
        products: {
          where: { publicationStatus: 'PUBLISHED' },
          include: {
            images: true,
            variants: true,
            inventory: true
          }
        }
      }
    });

    if (!category) {
      throw new NotFoundError(`Category with ID '${id}' not found.`);
    }

    return category;
  }

  static async createCategory(data: z.infer<typeof createCategorySchema>) {
    const existing = await prisma.category.findUnique({
      where: {
        unitId_slug: {
          unitId: data.unitId,
          slug: data.slug
        }
      }
    });

    if (existing) {
      throw new ConflictError(`A category with slug '${data.slug}' already exists in this business unit.`);
    }

    return prisma.category.create({
      data,
      include: { unit: true }
    });
  }

  static async updateCategory(id: string, data: z.infer<typeof updateCategorySchema>) {
    await this.getCategoryById(id);
    return prisma.category.update({
      where: { id },
      data,
      include: { unit: true }
    });
  }

  static async deleteCategory(id: string) {
    await this.getCategoryById(id);
    return prisma.category.update({
      where: { id },
      data: { isActive: false }
    });
  }
}

