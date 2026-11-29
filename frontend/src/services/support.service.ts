import api from '../lib/api';
import { ApiResponse, SupportTicket, SupportMessage } from '../types';

export interface CreateTicketInput {
  subject: string;
  category: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  message: string;
  attachmentUrl?: string;
}

export interface AddMessageInput {
  message: string;
  attachmentUrl?: string;
}

export const supportService = {
  async getAll(params?: {
    status?: string;
    priority?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<SupportTicket[]>> {
    const res = await api.get<ApiResponse<SupportTicket[]>>('/support/tickets', { params });
    return res.data;
  },

  async getById(id: string): Promise<ApiResponse<SupportTicket>> {
    const res = await api.get<ApiResponse<SupportTicket>>(`/support/tickets/${id}`);
    return res.data;
  },

  async create(data: CreateTicketInput): Promise<ApiResponse<SupportTicket>> {
    const res = await api.post<ApiResponse<SupportTicket>>('/support/tickets', data);
    return res.data;
  },

  async addMessage(id: string, data: AddMessageInput): Promise<ApiResponse<SupportMessage>> {
    const res = await api.post<ApiResponse<SupportMessage>>(`/support/tickets/${id}/messages`, data);
    return res.data;
  },

  async updateStatus(id: string, status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_ON_CUSTOMER' | 'RESOLVED' | 'CLOSED'): Promise<ApiResponse<SupportTicket>> {
    const res = await api.put<ApiResponse<SupportTicket>>(`/support/tickets/${id}/status`, { status });
    return res.data;
  },
};

