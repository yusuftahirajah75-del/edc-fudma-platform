import { prisma } from '../../config/prisma';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../utils/errors';
import { generateCustomRequestReference } from '../../utils/reference';
import { createCustomRequestSchema, reviewCustomRequestSchema } from './customRequests.schema';
import { z } from 'zod';
import { AuthenticatedUser } from '../../middleware/auth';
import { UserRole } from '@prisma/client';

export class CustomRequestsService {
  static async createCustomRequest(customerId: string, data: z.infer<typeof createCustomRequestSchema>) {
    const unit = await prisma.unit.findUnique({ where: { id: data.unitId } });
    if (!unit || !unit.isActive) {
      throw new NotFoundError('Business unit not found or inactive.');
    }

    if (!unit.supportsCustomOrders) {
      throw new BadRequestError(`The ${unit.name} does not accept custom orders at this time.`);
    }

    const reference = generateCustomRequestReference();
    const completionDate = data.preferredCompletionDate ? new Date(data.preferredCompletionDate) : null;

    const request = await prisma.customOrderRequest.create({
      data: {
        reference,
        customerId,
        unitId: data.unitId,
        requestType: data.requestType,
        title: data.title,
        description: data.description,
        quantity: data.quantity,
        specifications: data.specifications,
        preferredCompletionDate: completionDate,
        referenceImageUrls: data.referenceImageUrls
      },
      include: {
        unit: { select: { id: true, name: true, code: true } },
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } }
      }
    });

    // Create in-app customer notification
    await prisma.notification.create({
      data: {
        userId: customerId,
        title: 'Custom Order Request Submitted',
        message: `Your request (${reference}) for ${unit.name} has been received and is awaiting staff review.`,
        type: 'CUSTOM_ORDER',
        link: `/customer/custom-requests/${request.id}`
      }
    });

    return request;
  }

  static async getCustomRequests(user: AuthenticatedUser, unitId?: string, status?: any) {
    let where: any = {};

    if (user.role === UserRole.CUSTOMER) {
      where.customerId = user.id;
    } else if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.CENTER_ADMIN) {
      if (unitId) where.unitId = unitId;
    } else {
      // Unit Staff / Manager
      where.unitId = { in: user.assignedUnitIds };
      if (unitId && user.assignedUnitIds.includes(unitId)) {
        where.unitId = unitId;
      }
    }

    if (status) {
      where.status = status;
    }

    return prisma.customOrderRequest.findMany({
      where,
      include: {
        unit: { select: { id: true, name: true, code: true } },
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        quotations: { select: { id: true, quotationNumber: true, status: true, totalAmount: true } },
        designProofs: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getCustomRequestById(id: string, user: AuthenticatedUser) {
    const request = await prisma.customOrderRequest.findUnique({
      where: { id },
      include: {
        unit: true,
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        reviewedBy: { select: { id: true, fullName: true, email: true } },
        quotations: {
          include: {
            items: true,
            preparedBy: { select: { id: true, fullName: true } }
          }
        },
        designProofs: {
          include: {
            uploadedBy: { select: { id: true, fullName: true } }
          }
        }
      }
    });

    if (!request) {
      throw new NotFoundError('Custom order request not found.');
    }

    // Enforce Ownership & Isolation
    if (user.role === UserRole.CUSTOMER && request.customerId !== user.id) {
      throw new ForbiddenError('You are not authorized to access this custom order request.');
    }

    if (
      user.role !== UserRole.CUSTOMER &&
      user.role !== UserRole.SUPER_ADMIN &&
      user.role !== UserRole.CENTER_ADMIN &&
      !user.assignedUnitIds.includes(request.unitId)
    ) {
      throw new ForbiddenError('You do not have authorization to view requests for this business unit.');
    }

    return request;
  }

  static async reviewCustomRequest(id: string, staffUser: AuthenticatedUser, data: z.infer<typeof reviewCustomRequestSchema>) {
    const request = await this.getCustomRequestById(id, staffUser);

    const updated = await prisma.customOrderRequest.update({
      where: { id },
      data: {
        status: data.status,
        staffNotes: data.staffNotes,
        reviewedById: staffUser.id,
        reviewedAt: new Date()
      },
      include: {
        unit: true,
        customer: true
      }
    });

    // Notify customer
    await prisma.notification.create({
      data: {
        userId: request.customerId,
        title: `Custom Request Update: ${data.status}`,
        message: `Your custom request (${request.reference}) status has been updated to ${data.status}. Staff notes: ${data.staffNotes}`,
        type: 'CUSTOM_ORDER',
        link: `/customer/custom-requests/${request.id}`
      }
    });

    return updated;
  }
}

