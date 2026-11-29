import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';
import { z } from 'zod';
import { updateUnitSchema } from './units.schema';

export class UnitsService {
  static async getAllUnits() {
    return prisma.unit.findMany({
      where: { isActive: true },
      include: {
        categories: {
          where: { isActive: true },
          select: { id: true, name: true, slug: true, sortOrder: true }
        },
        _count: {
          select: { products: true }
        }
      },
      orderBy: { name: 'asc' }
    });
  }

  static async getUnitBySlug(slug: string) {
    const unit = await prisma.unit.findUnique({
      where: { slug },
      include: {
        categories: {
          where: { isActive: true },
          include: {
            products: {
              where: { publicationStatus: 'PUBLISHED' },
              take: 6,
              include: {
                images: { where: { isPrimary: true }, take: 1 },
                inventory: true
              }
            }
          }
        },
        products: {
          where: { publicationStatus: 'PUBLISHED' },
          take: 12,
          include: {
            images: true,
            variants: true,
            inventory: true
          }
        }
      }
    });

    if (!unit) {
      throw new NotFoundError(`Business unit with slug '${slug}' not found.`);
    }

    return unit;
  }

  static async getUnitById(id: string) {
    const unit = await prisma.unit.findUnique({
      where: { id },
      include: {
        categories: true,
        staffAssignments: {
          include: {
            staffProfile: {
              include: {
                user: {
                  select: { id: true, fullName: true, email: true, phoneNumber: true, role: true }
                }
              }
            }
          }
        }
      }
    });

    if (!unit) {
      throw new NotFoundError(`Business unit with ID '${id}' not found.`);
    }

    return unit;
  }

  static async updateUnit(id: string, data: z.infer<typeof updateUnitSchema>) {
    await this.getUnitById(id);
    return prisma.unit.update({
      where: { id },
      data
    });
  }

  static async getUnitStaff(id: string) {
    await this.getUnitById(id);
    return prisma.staffUnitAssignment.findMany({
      where: { unitId: id },
      include: {
        staffProfile: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, phoneNumber: true, role: true }
            }
          }
        }
      }
    });
  }
}

