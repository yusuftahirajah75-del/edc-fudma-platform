import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/prisma';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  staffProfileId?: string;
  assignedUnitIds: string[];
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let decoded: { userId: string; email: string; role: UserRole } | null = null;

    // 1. Check Authorization Header: Bearer <token> FIRST (most reliable across proxy/CORS)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      const headerToken = req.headers.authorization.split(' ')[1];
      if (headerToken && headerToken !== 'null' && headerToken !== 'undefined') {
        try {
          decoded = verifyAccessToken(headerToken);
        } catch {
          decoded = null;
        }
      }
    }

    // 2. Fall back to HTTP-only cookie if Bearer header was not provided or expired
    if (!decoded && req.cookies && req.cookies.access_token) {
      try {
        decoded = verifyAccessToken(req.cookies.access_token);
      } catch {
        decoded = null;
      }
    }

    if (!decoded) {
      throw new UnauthorizedError('Authentication token missing or expired. Please log in.');
    }

    // Fetch user with staff unit assignments if applicable
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        staffProfile: {
          include: {
            unitAssignments: true
          }
        }
      }
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('User account not found or has been deactivated.');
    }

    const assignedUnitIds = user.staffProfile?.unitAssignments.map(ua => ua.unitId) || [];

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
      isVerified: user.isVerified,
      staffProfileId: user.staffProfile?.id,
      assignedUnitIds
    };

    next();
  } catch (error) {
    next(new UnauthorizedError('Invalid or expired authentication session. Please sign in again.'));
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }

    // SUPER_ADMIN and CENTER_ADMIN always pass role checks
    if (req.user.role === UserRole.SUPER_ADMIN || req.user.role === UserRole.CENTER_ADMIN) {
      return next();
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Access forbidden: Role '${req.user.role}' is not authorized to perform this operation.`
        )
      );
    }

    next();
  };
}

export function requireUnitAccess(unitIdExtractor: (req: Request) => string | undefined) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }

    // In Version 1.0, Super Admin, Center Admin, and Unit Managers without strict single-unit lock can manage operations
    if (
      req.user.role === UserRole.SUPER_ADMIN ||
      req.user.role === UserRole.CENTER_ADMIN ||
      req.user.assignedUnitIds.length === 0
    ) {
      return next();
    }

    const targetUnitId = unitIdExtractor(req);
    if (!targetUnitId) {
      return next(new ForbiddenError('Target unit ID not identified in request context.'));
    }

    // Verify staff has direct assignment to this unit
    const hasAccess = req.user.assignedUnitIds.includes(targetUnitId);
    if (!hasAccess) {
      return next(
        new ForbiddenError(
          'Unit isolation violation: You do not have authorization to manage or view records for this EDC business unit.'
        )
      );
    }

    next();
  };
}
