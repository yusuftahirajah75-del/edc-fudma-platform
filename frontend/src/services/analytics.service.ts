import api from '../lib/api';
import { ApiResponse, AnalyticsOverview, UnitRevenue } from '../types';

export const analyticsService = {
  async getOverview(): Promise<ApiResponse<AnalyticsOverview>> {
    const res = await api.get<ApiResponse<AnalyticsOverview>>('/analytics/overview');
    return res.data;
  },

  async getRevenueByUnit(): Promise<ApiResponse<UnitRevenue[]>> {
    const res = await api.get<ApiResponse<UnitRevenue[]>>('/analytics/revenue-by-unit');
    return res.data;
  },

  async getTopProducts(): Promise<ApiResponse<any[]>> {
    const res = await api.get<ApiResponse<any[]>>('/analytics/top-products');
    return res.data;
  },
};

