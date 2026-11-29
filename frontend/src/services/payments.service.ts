import api from '../lib/api';
import { ApiResponse, Payment, PaymentInitializationResult, Refund } from '../types';

export interface InitializePaymentInput {
  orderId: string;
  paymentMethod?: 'PAYSTACK' | 'BANK_TRANSFER' | 'CASH_ON_PICKUP' | 'POS_ON_PICKUP';
}

export interface SubmitBankTransferInput {
  orderId: string;
  bankTransferProofUrl: string;
  bankTransferNotes: string;
}

export interface VerifyBankTransferInput {
  paymentId: string;
  status: 'APPROVE' | 'REJECT';
  notes?: string;
}

export interface RequestRefundInput {
  paymentId: string;
  amount: number;
  reason: string;
}

export interface ProcessRefundInput {
  refundId: string;
  action: 'APPROVE' | 'REJECT';
  notes?: string;
}

export const paymentsService = {
  async initialize(data: InitializePaymentInput): Promise<ApiResponse<PaymentInitializationResult>> {
    const res = await api.post<ApiResponse<PaymentInitializationResult>>('/payments/initialize', data);
    return res.data;
  },

  async verify(reference: string): Promise<ApiResponse<{ verified: boolean; payment: Payment }>> {
    const res = await api.get<ApiResponse<{ verified: boolean; payment: Payment }>>(`/payments/verify/${reference}`);
    return res.data;
  },

  async submitBankTransfer(data: SubmitBankTransferInput): Promise<ApiResponse<Payment>> {
    const res = await api.post<ApiResponse<Payment>>('/payments/bank-transfer', data);
    return res.data;
  },

  async verifyBankTransfer(data: VerifyBankTransferInput): Promise<ApiResponse<Payment>> {
    const res = await api.put<ApiResponse<Payment>>('/payments/bank-transfer/verify', data);
    return res.data;
  },

  async requestRefund(data: RequestRefundInput): Promise<ApiResponse<Refund>> {
    const res = await api.post<ApiResponse<Refund>>('/payments/refunds/request', data);
    return res.data;
  },

  async processRefund(data: ProcessRefundInput): Promise<ApiResponse<Refund>> {
    const res = await api.put<ApiResponse<Refund>>('/payments/refunds/process', data);
    return res.data;
  },
};

