import { prisma } from '../../config/prisma';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { generateTicketNumber } from '../../utils/reference';
import { createTicketSchema, addTicketMessageSchema, updateTicketStatusSchema } from './support.schema';
import { z } from 'zod';
import { AuthenticatedUser } from '../../middleware/auth';
import { UserRole, TicketStatus } from '@prisma/client';

export class SupportService {
  static async createTicket(user: AuthenticatedUser, data: z.infer<typeof createTicketSchema>) {
    const ticketNumber = generateTicketNumber();

    return prisma.supportTicket.create({
      data: {
        ticketNumber,
        customerId: user.id,
        subject: data.subject,
        category: data.category,
        priority: data.priority,
        status: TicketStatus.OPEN,
        messages: {
          create: {
            senderId: user.id,
            message: data.message,
            attachmentUrl: data.attachmentUrl,
            isStaffReply: false
          }
        }
      },
      include: {
        messages: true,
        customer: { select: { fullName: true, email: true } }
      }
    });
  }

  static async getTickets(user: AuthenticatedUser, status?: TicketStatus) {
    let where: any = {};

    if (user.role === UserRole.CUSTOMER) {
      where.customerId = user.id;
    }

    if (status) {
      where.status = status;
    }

    return prisma.supportTicket.findMany({
      where,
      include: {
        customer: { select: { fullName: true, email: true } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
        _count: { select: { messages: true } }
      },
      orderBy: { updatedAt: 'desc' }
    });
  }

  static async getTicketById(id: string, user: AuthenticatedUser) {
    const ticket = await prisma.supportTicket.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
        messages: {
          include: { sender: { select: { id: true, fullName: true, role: true } } },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!ticket) {
      throw new NotFoundError('Support ticket not found.');
    }

    if (user.role === UserRole.CUSTOMER && ticket.customerId !== user.id) {
      throw new ForbiddenError('You can only view your own support tickets.');
    }

    return ticket;
  }

  static async addMessage(ticketId: string, user: AuthenticatedUser, data: z.infer<typeof addTicketMessageSchema>) {
    const ticket = await this.getTicketById(ticketId, user);

    const isStaff = user.role !== UserRole.CUSTOMER;

    const message = await prisma.supportMessage.create({
      data: {
        ticketId,
        senderId: user.id,
        message: data.message,
        attachmentUrl: data.attachmentUrl,
        isStaffReply: isStaff
      },
      include: {
        sender: { select: { fullName: true, role: true } }
      }
    });

    // If staff replies, move ticket to IN_PROGRESS
    if (isStaff && ticket.status === TicketStatus.OPEN) {
      await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status: TicketStatus.IN_PROGRESS }
      });
    }

    // Notify other party
    const recipientId = isStaff ? ticket.customerId : null;
    if (recipientId) {
      await prisma.notification.create({
        data: {
          userId: recipientId,
          title: `Reply on Ticket ${ticket.ticketNumber}`,
          message: `${user.fullName}: ${data.message.substring(0, 80)}...`,
          type: 'SUPPORT',
          link: `/customer/support/${ticket.id}`
        }
      });
    }

    return message;
  }

  static async updateStatus(ticketId: string, data: z.infer<typeof updateTicketStatusSchema>) {
    const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
    if (!ticket) {
      throw new NotFoundError('Support ticket not found.');
    }

    return prisma.supportTicket.update({
      where: { id: ticketId },
      data: { status: data.status }
    });
  }
}

