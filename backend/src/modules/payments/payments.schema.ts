import { z } from 'zod';
import { PaymentMethod, RefundStatus } from '@prisma/client';

export const initializePaymentSchema = z.object({
  orderId: z.string().uuid('Valid order ID is required'),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.PAYSTACK)
});

export const submitBankTransferSchema = z.object({
  orderId: z.string().uuid('Valid order ID is required'),
  bankTransferProofUrl: z.string().min(1, 'Proof of payment receipt or document URL is required'),
  bankTransferNotes: z.string().min(3, 'Bank name, sender account name, and payment remarks are required')
});

export const verifyBankTransferSchema = z.object({
  paymentId: z.string().uuid('Payment ID is required'),
  status: z.enum(['APPROVE', 'REJECT']),
  notes: z.string().optional()
});

export const requestRefundSchema = z.object({
  paymentId: z.string().uuid('Payment ID is required'),
  amount: z.number().min(1, 'Refund amount must be greater than 0'),
  reason: z.string().min(5, 'Detailed reason for refund is required')
});

export const processRefundSchema = z.object({
  refundId: z.string().uuid('Refund ID is required'),
  action: z.enum(['APPROVE', 'REJECT']),
  notes: z.string().optional()
});

