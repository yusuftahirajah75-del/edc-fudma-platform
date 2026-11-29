import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';
import { updateProfileSchema } from './users.schema';
import { z } from 'zod';

export class UsersService {
  static async updateProfile(userId: string, data: z.infer<typeof updateProfileSchema>) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { customerProfile: true }
    });

    if (!user) {
      throw new NotFoundError('User not found.');
    }

    return prisma.$transaction(async (tx) => {
      if (data.fullName || data.phoneNumber) {
        await tx.user.update({
          where: { id: userId },
          data: {
            fullName: data.fullName,
            phoneNumber: data.phoneNumber
          }
        });
      }

      if (data.customerProfile) {
        await tx.customerProfile.upsert({
          where: { userId },
          update: data.customerProfile,
          create: {
            userId,
            ...data.customerProfile
          }
        });
      }

      return tx.user.findUnique({
        where: { id: userId },
        include: { customerProfile: true, staffProfile: true }
      });
    });
  }
}

