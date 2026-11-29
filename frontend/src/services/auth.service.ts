import apiClient from '../lib/api';
import { ApiResponse, User, LoginInput, RegisterInput } from '../types';

export const authService = {
  async register(data: RegisterInput): Promise<ApiResponse<{ user: User; accessToken: string }>> {
    const res = await apiClient.post<ApiResponse<{ user: User; accessToken: string }>>('/auth/register', data);
    return res.data;
  },

  async login(data: LoginInput): Promise<ApiResponse<{ user: User; accessToken: string }>> {
    const res = await apiClient.post<ApiResponse<{ user: User; accessToken: string }>>('/auth/login', data);
    return res.data;
  },

  async logout(): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/logout');
    return res.data;
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    return res.data;
  },

  async getMe(): Promise<ApiResponse<User>> {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    return res.data;
  },

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/change-password', data);
    return res.data;
  },

  async requestPasswordReset(email: string): Promise<ApiResponse<{ message: string; debugToken?: string }>> {
    const res = await apiClient.post<ApiResponse<{ message: string; debugToken?: string }>>('/auth/request-password-reset', { email });
    return res.data;
  },

  async resetPassword(data: { token: string; newPassword: string }): Promise<ApiResponse<null>> {
    const res = await apiClient.post<ApiResponse<null>>('/auth/reset-password', data);
    return res.data;
  },
};
