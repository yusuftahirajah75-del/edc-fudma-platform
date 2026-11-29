import { prisma } from '../../config/prisma';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { addProductionUpdateSchema, submitDesignProofSchema, reviewDesignProofSchema } from './production.schema';
import { z } from 'zod';
import { AuthenticatedUser } from '../../middleware/auth';
import { UserRole, ProofStatus, OrderStatus } from '@prisma/client';

export class ProductionService {
  static async addProductionUpdate(
    orderId: string,
    staffUser: AuthenticatedUser,
    data: z.infer<typeof addProductionUpdateSchema>
  ) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { customer: true }
    });

    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    const update = await prisma.productionUpdate.create({
      data: {
        orderId,
        stage: data.stage,
        description: data.description,
        progressPercentage: data.progressPercentage,
        photoUrls: data.photoUrls,
        recordedById: staffUser.id
      },
      include: {
        recordedBy: { select: { fullName: true } }
      }
    });

    // Notify customer
    await prisma.notification.create({
      data: {
        userId: order.customerId,
        title: `Production Progress: ${data.stage} (${data.progressPercentage}%)`,
        message: data.description,
        type: 'PRODUCTION',
        link: `/customer/orders/${order.id}`
      }
    });

    return update;
  }

  static async submitDesignProof(staffUser: AuthenticatedUser, data: z.infer<typeof submitDesignProofSchema>) {
    const proof = await prisma.designProof.create({
      data: {
        orderId: data.orderId,
        customRequestId: data.customRequestId,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
        version: data.version,
        notes: data.notes,
        status: ProofStatus.PENDING_APPROVAL,
        uploadedById: staffUser.id
      },
      include: {
        uploadedBy: { select: { fullName: true } }
      }
    });

    // If linked to order, update status to AWAITING_DESIGN_APPROVAL
    if (data.orderId) {
      const order = await prisma.order.findUnique({ where: { id: data.orderId } });
      if (order) {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.AWAITING_DESIGN_APPROVAL }
        });

        await prisma.notification.create({
          data: {
            userId: order.customerId,
            title: 'Design Proof Ready for Approval',
            message: `A new design proof (v${data.version}) has been uploaded for Order ${order.orderNumber}. Please review and approve to proceed with production.`,
            type: 'DESIGN_PROOF',
            link: `/customer/orders/${order.id}`
          }
        });
      }
    }

    return proof;
  }

  static async reviewDesignProof(
    proofId: string,
    customerUser: AuthenticatedUser,
    data: z.infer<typeof reviewDesignProofSchema>
  ) {
    const proof = await prisma.designProof.findUnique({
      where: { id: proofId },
      include: { order: true, customRequest: true }
    });

    if (!proof) {
      throw new NotFoundError('Design proof not found.');
    }

    // Verify customer ownership
    const isOwner =
      proof.order?.customerId === customerUser.id ||
      proof.customRequest?.customerId === customerUser.id ||
      customerUser.role === UserRole.SUPER_ADMIN ||
      customerUser.role === UserRole.CENTER_ADMIN;

    if (!isOwner) {
      throw new ForbiddenError('You can only review proofs for your own orders.');
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.designProof.update({
        where: { id: proofId },
        data: {
          status: data.status,
          feedback: data.feedback,
          reviewedById: customerUser.id,
          approvedAt: data.status === ProofStatus.APPROVED ? new Date() : null
        }
      });

      // If approved and order was awaiting approval, move back to PROCESSING
      if (proof.orderId && data.status === ProofStatus.APPROVED) {
        await tx.order.update({
          where: { id: proof.orderId },
          data: { status: OrderStatus.PROCESSING }
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: proof.orderId,
            previousStatus: OrderStatus.AWAITING_DESIGN_APPROVAL,
            newStatus: OrderStatus.PROCESSING,
            changedById: customerUser.id,
            reason: 'Design proof approved by customer',
            customerMessage: 'Design proof approved. Printing/Production is now progressing.'
          }
        });
      }

      return updated;
    });
  }
}

