import api from '../lib/api';
import { ApiResponse, Quotation, Order } from '../types';

export interface CreateQuotationInput {
  customRequestId?: string;
  customerId: string;
  unitId: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
  deliveryFee?: number;
  discountAmount?: number;
  validDays?: number;
  customerNote?: string;
  termsAndConditions?: string;
}

export interface RejectQuotationInput {
  rejectionReason: string;
}

export const quotationsService = {
  async getAll(params?: {
    status?: string;
    unitId?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Quotation[]>> {
    const res = await api.get<ApiResponse<Quotation[]>>('/quotations', { params });
    return res.data;
  },

  async getById(id: string): Promise<ApiResponse<Quotation>> {
    const res = await api.get<ApiResponse<Quotation>>(`/quotations/${id}`);
    return res.data;
  },

  async create(data: CreateQuotationInput): Promise<ApiResponse<Quotation>> {
    const res = await api.post<ApiResponse<Quotation>>('/quotations', data);
    return res.data;
  },

  async accept(id: string): Promise<ApiResponse<{ quotation: Quotation; order: Order }>> {
    const res = await api.post<ApiResponse<{ quotation: Quotation; order: Order }>>(`/quotations/${id}/accept`);
    return res.data;
  },

  async reject(id: string, data: RejectQuotationInput): Promise<ApiResponse<Quotation>> {
    const res = await api.post<ApiResponse<Quotation>>(`/quotations/${id}/reject`, data);
    return res.data;
  },
};

