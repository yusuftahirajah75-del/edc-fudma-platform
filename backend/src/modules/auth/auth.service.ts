import crypto from 'crypto';
import { prisma } from '../../config/prisma';
import { hashPassword, comparePassword } from '../../utils/hash';
import { signAccessToken, signRefreshToken } from '../../utils/jwt';
import { ConflictError, UnauthorizedError, NotFoundError, BadRequestError } from '../../utils/errors';
import { registerSchema, loginSchema, changePasswordSchema, resetPasswordSchema } from './auth.schema';
import { z } from 'zod';
import { UserRole } from '@prisma/client';

export class AuthService {
  static async registerCustomer(data: z.infer<typeof registerSchema>) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (existing) {
      throw new ConflictError('An account with this email address already exists.');
    }

    const passwordHash = await hashPassword(data.password);

    // Create user and linked customer profile in a single transaction
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        role: UserRole.CUSTOMER,
        isActive: true,
        isVerified: true, // Auto-verified for seamless on-boarding in dev/demo
        customerProfile: {
          create: {
            customerType: data.customerType,
            matricOrRegNumber: data.matricOrRegNumber,
            department: data.department,
            faculty: data.faculty,
            address: data.address
          }
        },
        cart: {
          create: {} // Pre-provision an empty persistent cart
        }
      },
      include: {
        customerProfile: true
      }
    });

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const refreshToken = signRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        role: user.role,
        customerProfile: user.customerProfile
      },
      accessToken,
      refreshToken
    };
  }

  static async login(data: z.infer<typeof loginSchema>) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: {
        customerProfile: true,
        staffProfile: {
          include: {
            unitAssignments: {
              include: {
                unit: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account has been deactivated. Please contact EDC administrator.');
    }

    if (user.staffProfile?.isSuspended) {
      throw new UnauthorizedError('Staff account has been suspended. Please contact EDC administrator.');
    }

    const isMatch = await comparePassword(data.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    // Update lastLoginAt
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const assignedUnitIds = user.staffProfile?.unitAssignments.map(ua => ua.unitId) || [];

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      assignedUnitIds
    });

    const refreshToken = signRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      assignedUnitIds
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        role: user.role,
        customerProfile: user.customerProfile,
        staffProfile: user.staffProfile ? {
          id: user.staffProfile.id,
          staffNumber: user.staffProfile.staffNumber,
          designation: user.staffProfile.designation,
          department: user.staffProfile.department,
          unitAssignments: user.staffProfile.unitAssignments
        } : null
      },
      accessToken,
      refreshToken
    };
  }

  static async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        customerProfile: true,
        staffProfile: {
          include: {
            unitAssignments: {
              include: {
                unit: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      throw new NotFoundError('User profile not found.');
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber,
      role: user.role,
      isActive: user.isActive,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      customerProfile: user.customerProfile,
      staffProfile: user.staffProfile
    };
  }

  static async changePassword(userId: string, data: z.infer<typeof changePasswordSchema>) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found.');
    }

    const isMatch = await comparePassword(data.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestError('Current password provided is incorrect.');
    }

    const newHash = await hashPassword(data.newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash }
    });

    return { message: 'Password changed successfully.' };
  }

  static async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Do not leak whether an account exists
      return { message: 'If an account exists with this email, a reset token has been dispatched.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires
      }
    });

    // In a live environment, send via email service. Returned here for test verification.
    return {
      message: 'If an account exists with this email, a reset token has been dispatched.',
      debugToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined
    };
  }

  static async resetPassword(data: z.infer<typeof resetPasswordSchema>) {
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: data.token,
        passwordResetExpires: { gt: new Date() }
      }
    });

    if (!user) {
      throw new BadRequestError('Password reset token is invalid or has expired.');
    }

    const newHash = await hashPassword(data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash,
        passwordResetToken: null,
        passwordResetExpires: null
      }
    });

    return { message: 'Password has been successfully reset. Please log in with your new password.' };
  }
}

