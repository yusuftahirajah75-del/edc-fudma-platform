import api from '../lib/api';
import { ApiResponse, Appointment } from '../types';

export interface CreateAppointmentInput {
  unitId: string;
  serviceType: string;
  preferredDate: string;
  preferredTimeSlot: string;
  notes?: string;
}

export interface UpdateAppointmentStatusInput {
  status: 'PENDING' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
  rescheduledDate?: string;
  rescheduledTimeSlot?: string;
  staffNotes?: string;
}

export const appointmentsService = {
  async create(data: CreateAppointmentInput): Promise<ApiResponse<Appointment>> {
    const res = await api.post<ApiResponse<Appointment>>('/appointments', data);
    return res.data;
  },

  async getAll(params?: {
    unitId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Appointment[]>> {
    const res = await api.get<ApiResponse<Appointment[]>>('/appointments', { params });
    return res.data;
  },

  async updateStatus(id: string, data: UpdateAppointmentStatusInput): Promise<ApiResponse<Appointment>> {
    const res = await api.put<ApiResponse<Appointment>>(`/appointments/${id}/status`, data);
    return res.data;
  },
};

