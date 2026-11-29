import apiClient from '../lib/api';
import { ApiResponse, Product, Category } from '../types';

export interface ProductQueryParams {
  q?: string;
  unitSlug?: string;
  unitId?: string;
  categorySlug?: string;
  categoryId?: string;
  isQuotationOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export const productsService = {
  async getAll(params?: ProductQueryParams): Promise<ApiResponse<Product[]>> {
    const res = await apiClient.get<ApiResponse<Product[]>>('/products', { params });
    return res.data;
  },

  async getProducts(params?: ProductQueryParams): Promise<ApiResponse<Product[]>> {
    const res = await apiClient.get<ApiResponse<Product[]>>('/products', { params });
    return res.data;
  },

  async getBySlug(slug: string): Promise<ApiResponse<Product>> {
    const res = await apiClient.get<ApiResponse<Product>>(`/products/slug/${slug}`);
    return res.data;
  },

  async getProductBySlug(slug: string): Promise<ApiResponse<Product>> {
    const res = await apiClient.get<ApiResponse<Product>>(`/products/slug/${slug}`);
    return res.data;
  },

  async getById(id: string): Promise<ApiResponse<Product>> {
    const res = await apiClient.get<ApiResponse<Product>>(`/products/id/${id}`);
    return res.data;
  },

  async getCategories(unitId?: string): Promise<ApiResponse<Category[]>> {
    const res = await apiClient.get<ApiResponse<Category[]>>('/categories', { params: { unitId } });
    return res.data;
  },

  async create(data: any): Promise<ApiResponse<Product>> {
    const res = await apiClient.post<ApiResponse<Product>>('/products', data);
    return res.data;
  },

  async createProduct(data: any): Promise<ApiResponse<Product>> {
    const res = await apiClient.post<ApiResponse<Product>>('/products', data);
    return res.data;
  },

  async update(id: string, data: any): Promise<ApiResponse<Product>> {
    const res = await apiClient.put<ApiResponse<Product>>(`/products/${id}`, data);
    return res.data;
  },

  async delete(id: string): Promise<ApiResponse<null>> {
    const res = await apiClient.delete<ApiResponse<null>>(`/products/${id}`);
    return res.data;
  },

  async addImage(productId: string, data: { url: string; altText?: string; isPrimary?: boolean; sortOrder?: number }): Promise<ApiResponse<any>> {
    const res = await apiClient.post<ApiResponse<any>>(`/products/${productId}/images`, data);
    return res.data;
  },

  async deleteImage(productId: string, imageId: string): Promise<ApiResponse<null>> {
    const res = await apiClient.delete<ApiResponse<null>>(`/products/${productId}/images/${imageId}`);
    return res.data;
  },

  async setPrimaryImage(productId: string, imageId: string): Promise<ApiResponse<any>> {
    const res = await apiClient.put<ApiResponse<any>>(`/products/${productId}/images/${imageId}/primary`, {});
    return res.data;
  },
};
