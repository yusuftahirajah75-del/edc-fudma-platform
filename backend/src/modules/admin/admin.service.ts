import { prisma } from '../../config/prisma';
import { NotFoundError, ConflictError } from '../../utils/errors';
import { provisionStaffSchema, updateStaffUnitAssignmentsSchema, updateSystemSettingSchema } from './admin.schema';
import { z } from 'zod';
import { UserRole } from '@prisma/client';

export class AdminService {
  static async getUsers(params: { role?: UserRole; search?: string; page?: number; limit?: number }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {
      ...(params.role && { role: params.role }),
      ...(params.search && {
        OR: [
          { email: { contains: params.search, mode: 'insensitive' } },
          { fullName: { contains: params.search, mode: 'insensitive' } }
        ]
      })
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          fullName: true,
          phoneNumber: true,
          role: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
          lastLoginAt: true,
          staffProfile: {
            include: {
              unitAssignments: {
                include: { unit: { select: { id: true, name: true, code: true } } }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);

    return {
      users,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
    };
  }

  static async updateUserRole(userId: string, newRole: UserRole, actorId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found.');
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data: { role: newRole }
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'USER_ROLE_CHANGED',
          entityType: 'User',
          entityId: userId,
          details: { previousRole: user.role, newRole }
        }
      });

      return updated;
    });
  }

  static async provisionStaff(data: z.infer<typeof provisionStaffSchema>, actorId: string) {
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
      include: { staffProfile: true }
    });

    if (!user) {
      throw new NotFoundError('User not found.');
    }

    if (user.staffProfile) {
      throw new ConflictError('A staff profile already exists for this user.');
    }

    return prisma.$transaction(async (tx) => {
      // 1. Create StaffProfile
      const staffProfile = await tx.staffProfile.create({
        data: {
          userId: data.userId,
          staffNumber: data.staffNumber,
          designation: data.designation,
          department: data.department
        }
      });

      // 2. Assign to Units
      for (const unitId of data.assignedUnitIds) {
        await tx.staffUnitAssignment.create({
          data: {
            staffProfileId: staffProfile.id,
            unitId,
            unitRole: data.roleInUnit
          }
        });
      }

      // 3. Promote user role if currently customer
      if (user.role === UserRole.CUSTOMER) {
        await tx.user.update({
          where: { id: user.id },
          data: { role: UserRole.PRODUCTION_STAFF }
        });
      }

      // 4. Audit Log
      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'STAFF_PROVISIONED',
          entityType: 'StaffProfile',
          entityId: staffProfile.id,
          details: {
            staffNumber: data.staffNumber,
            designation: data.designation,
            unitIds: data.assignedUnitIds
          }
        }
      });

      return staffProfile;
    });
  }

  static async updateStaffUnitAssignments(
    staffProfileId: string,
    data: z.infer<typeof updateStaffUnitAssignmentsSchema>,
    actorId: string
  ) {
    const staff = await prisma.staffProfile.findUnique({
      where: { id: staffProfileId }
    });

    if (!staff) {
      throw new NotFoundError('Staff profile not found.');
    }

    return prisma.$transaction(async (tx) => {
      // Remove old assignments
      await tx.staffUnitAssignment.deleteMany({
        where: { staffProfileId }
      });

      // Insert new assignments
      for (const unitId of data.assignedUnitIds) {
        await tx.staffUnitAssignment.create({
          data: {
            staffProfileId,
            unitId,
            unitRole: data.roleInUnit
          }
        });
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'STAFF_UNIT_ASSIGNMENTS_UPDATED',
          entityType: 'StaffProfile',
          entityId: staffProfileId,
          details: { assignedUnitIds: data.assignedUnitIds }
        }
      });

      return tx.staffProfile.findUnique({
        where: { id: staffProfileId },
        include: { unitAssignments: { include: { unit: true } } }
      });
    });
  }

  static async getAuditLogs(params: { action?: string; entityType?: string; page?: number; limit?: number }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {
      ...(params.action && { action: params.action }),
      ...(params.entityType && { entityType: params.entityType })
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { select: { fullName: true, email: true, role: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.auditLog.count({ where })
    ]);

    return {
      logs,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
    };
  }

  static async getSystemSettings() {
    return prisma.systemSetting.findMany({
      orderBy: { key: 'asc' }
    });
  }

  static async updateSystemSetting(data: z.infer<typeof updateSystemSettingSchema>) {
    return prisma.systemSetting.upsert({
      where: { key: data.key },
      update: {
        value: data.value,
        description: data.description,
        isPublic: data.isPublic
      },
      create: {
        key: data.key,
        value: data.value,
        description: data.description,
        isPublic: data.isPublic
      }
    });
  }
}

