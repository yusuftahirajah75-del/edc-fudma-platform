import apiClient from '../lib/api';
import { ApiResponse, Unit } from '../types';

export const unitsService = {
  async getAll(): Promise<ApiResponse<Unit[]>> {
    const res = await apiClient.get<ApiResponse<Unit[]>>('/units');
    return res.data;
  },

  async getAllUnits(): Promise<ApiResponse<Unit[]>> {
    const res = await apiClient.get<ApiResponse<Unit[]>>('/units');
    return res.data;
  },

  async getBySlug(slug: string): Promise<ApiResponse<Unit>> {
    const res = await apiClient.get<ApiResponse<Unit>>(`/units/${slug}`);
    return res.data;
  },

  async getUnitBySlug(slug: string): Promise<ApiResponse<Unit>> {
    const res = await apiClient.get<ApiResponse<Unit>>(`/units/${slug}`);
    return res.data;
  },

  async getById(id: string): Promise<ApiResponse<Unit>> {
    const res = await apiClient.get<ApiResponse<Unit>>(`/units/id/${id}`);
    return res.data;
  },

  async update(id: string, data: Partial<Unit>): Promise<ApiResponse<Unit>> {
    const res = await apiClient.put<ApiResponse<Unit>>(`/units/${id}`, data);
    return res.data;
  },

  async updateUnit(id: string, data: Partial<Unit>): Promise<ApiResponse<Unit>> {
    const res = await apiClient.put<ApiResponse<Unit>>(`/units/${id}`, data);
    return res.data;
  },

  async getUnitStaff(id: string): Promise<ApiResponse<any[]>> {
    const res = await apiClient.get<ApiResponse<any[]>>(`/units/${id}/staff`);
    return res.data;
  },
};
