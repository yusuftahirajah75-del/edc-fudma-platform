import api from '../lib/api';
import { ApiResponse, Order, OrderTrackingDetails } from '../types';

export interface CheckoutInput {
  fulfillmentType: 'PICKUP' | 'CAMPUS_DELIVERY' | 'STATEWIDE_DELIVERY' | 'NATIONWIDE_COURIER';
  deliveryDetails?: {
    recipientName: string;
    recipientPhone: string;
    address: string;
    campusLocation?: string;
  };
  specialInstructions?: string;
}

export interface UpdateOrderStatusInput {
  status: string;
  reason: string;
  customerMessage?: string;
}

export interface AssignStaffInput {
  staffId: string;
  roleInOrder: string;
  notes?: string;
}

export const ordersService = {
  async checkout(data: CheckoutInput): Promise<ApiResponse<Order>> {
    const res = await api.post<ApiResponse<Order>>('/orders/checkout', data);
    return res.data;
  },

  async getAll(params?: {
    status?: string;
    unitId?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Order[]>> {
    const res = await api.get<ApiResponse<Order[]>>('/orders', { params });
    return res.data;
  },

  async getById(id: string): Promise<ApiResponse<Order>> {
    const res = await api.get<ApiResponse<Order>>(`/orders/${id}`);
    return res.data;
  },

  async track(orderNumber: string): Promise<ApiResponse<OrderTrackingDetails>> {
    const res = await api.get<ApiResponse<OrderTrackingDetails>>(`/orders/track/${orderNumber}`);
    return res.data;
  },

  async updateStatus(id: string, data: UpdateOrderStatusInput): Promise<ApiResponse<Order>> {
    const res = await api.put<ApiResponse<Order>>(`/orders/${id}/status`, data);
    return res.data;
  },

  async assignStaff(id: string, data: AssignStaffInput): Promise<ApiResponse<any>> {
    const res = await api.post<ApiResponse<any>>(`/orders/${id}/assign`, data);
    return res.data;
  },
};

