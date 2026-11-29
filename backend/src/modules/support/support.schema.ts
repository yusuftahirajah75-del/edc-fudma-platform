import { z } from 'zod';
import { TicketPriority, TicketStatus } from '@prisma/client';

export const createTicketSchema = z.object({
  subject: z.string().min(3, 'Subject is required').trim(),
  category: z.string().min(2, 'Category is required').trim(),
  priority: z.nativeEnum(TicketPriority).default(TicketPriority.MEDIUM),
  message: z.string().min(10, 'Initial message must be at least 10 characters').trim(),
  attachmentUrl: z.string().optional()
});

export const addTicketMessageSchema = z.object({
  message: z.string().min(2, 'Message cannot be empty').trim(),
  attachmentUrl: z.string().optional()
});

export const updateTicketStatusSchema = z.object({
  status: z.nativeEnum(TicketStatus)
});

