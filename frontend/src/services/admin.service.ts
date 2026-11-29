import api from '../lib/api';
import { ApiResponse, User } from '../types';

export interface UpdateUserRoleInput {
  role: string;
}

export interface ProvisionStaffInput {
  userId: string;
  staffNumber: string;
  designation: string;
  department?: string;
  assignedUnitIds: string[];
  roleInUnit?: string;
}

export interface UpdateStaffUnitAssignmentsInput {
  assignedUnitIds: string[];
  roleInUnit?: string;
}

export interface UpdateSettingInput {
  key: string;
  value: string;
  description?: string;
  isPublic?: boolean;
}

export const adminService = {
  async getUsers(params?: { role?: string; page?: number; limit?: number }): Promise<ApiResponse<User[]>> {
    const res = await api.get<ApiResponse<User[]>>('/admin/users', { params });
    return res.data;
  },

  async updateUserRole(userId: string, data: UpdateUserRoleInput): Promise<ApiResponse<User>> {
    const res = await api.put<ApiResponse<User>>(`/admin/users/${userId}/role`, data);
    return res.data;
  },

  async provisionStaff(data: ProvisionStaffInput): Promise<ApiResponse<any>> {
    const res = await api.post<ApiResponse<any>>('/admin/staff', data);
    return res.data;
  },

  async updateStaffUnitAssignments(staffId: string, data: UpdateStaffUnitAssignmentsInput): Promise<ApiResponse<any>> {
    const res = await api.put<ApiResponse<any>>(`/admin/staff/${staffId}/unit-assignments`, data);
    return res.data;
  },

  async getAuditLogs(params?: { page?: number; limit?: number }): Promise<ApiResponse<any[]>> {
    const res = await api.get<ApiResponse<any[]>>('/admin/audit-logs', { params });
    return res.data;
  },

  async getSettings(): Promise<ApiResponse<any[]>> {
    const res = await api.get<ApiResponse<any[]>>('/admin/settings');
    return res.data;
  },

  async updateSetting(data: UpdateSettingInput): Promise<ApiResponse<any>> {
    const res = await api.put<ApiResponse<any>>('/admin/settings', data);
    return res.data;
  },
};

