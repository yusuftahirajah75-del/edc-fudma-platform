import api from '../lib/api';
import { ApiResponse, CustomOrderRequest } from '../types';

export interface CreateCustomRequestInput {
  unitId: string;
  requestType: string;
  title: string;
  description: string;
  quantity: number;
  specifications: Record<string, any>;
  preferredCompletionDate?: string;
  referenceImageUrls?: string[];
}

export interface ReviewCustomRequestInput {
  status: 'PENDING_REVIEW' | 'UNDER_REVIEW' | 'QUOTATION_ISSUED' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
  staffNotes: string;
}

export const customRequestsService = {
  async create(data: CreateCustomRequestInput): Promise<ApiResponse<CustomOrderRequest>> {
    const res = await api.post<ApiResponse<CustomOrderRequest>>('/custom-requests', data);
    return res.data;
  },

  async getAll(params?: {
    unitId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<CustomOrderRequest[]>> {
    const res = await api.get<ApiResponse<CustomOrderRequest[]>>('/custom-requests', { params });
    return res.data;
  },

  async getById(id: string): Promise<ApiResponse<CustomOrderRequest>> {
    const res = await api.get<ApiResponse<CustomOrderRequest>>(`/custom-requests/${id}`);
    return res.data;
  },

  async review(id: string, data: ReviewCustomRequestInput): Promise<ApiResponse<CustomOrderRequest>> {
    const res = await api.put<ApiResponse<CustomOrderRequest>>(`/custom-requests/${id}/review`, data);
    return res.data;
  },
};

