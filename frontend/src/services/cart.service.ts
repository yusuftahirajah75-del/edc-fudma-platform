import api from '../lib/api';
import { ApiResponse, Cart, CartItem } from '../types';

export interface AddToCartInput {
  productId: string;
  variantId?: string | null;
  quantity: number;
  customizationNotes?: string;
}

export interface UpdateCartItemInput {
  quantity: number;
  customizationNotes?: string;
}

export const cartService = {
  async getCart(): Promise<ApiResponse<Cart>> {
    const res = await api.get<ApiResponse<Cart>>('/cart');
    return res.data;
  },

  async addItem(data: AddToCartInput): Promise<ApiResponse<CartItem>> {
    const res = await api.post<ApiResponse<CartItem>>('/cart/items', data);
    return res.data;
  },

  async updateItem(itemId: string, data: UpdateCartItemInput): Promise<ApiResponse<CartItem>> {
    const res = await api.put<ApiResponse<CartItem>>(`/cart/items/${itemId}`, data);
    return res.data;
  },

  async removeItem(itemId: string): Promise<ApiResponse<{ removed: boolean }>> {
    const res = await api.delete<ApiResponse<{ removed: boolean }>>(`/cart/items/${itemId}`);
    return res.data;
  },

  async clearCart(): Promise<ApiResponse<{ cleared: boolean }>> {
    const res = await api.delete<ApiResponse<{ cleared: boolean }>>('/cart');
    return res.data;
  },
};

