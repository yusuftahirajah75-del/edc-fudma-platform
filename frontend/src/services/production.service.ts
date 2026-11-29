import api from '../lib/api';
import { ApiResponse, ProductionUpdate, DesignProof } from '../types';

export interface AddProductionUpdateInput {
  stage: string;
  description: string;
  progressPercentage: number;
  photoUrls?: string[];
}

export interface SubmitDesignProofInput {
  orderId?: string;
  customRequestId?: string;
  fileUrl: string;
  fileType: string;
  version?: number;
  notes?: string;
}

export interface ReviewDesignProofInput {
  status: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
  feedback?: string;
}

export const productionService = {
  async addUpdate(orderId: string, data: AddProductionUpdateInput): Promise<ApiResponse<ProductionUpdate>> {
    const res = await api.post<ApiResponse<ProductionUpdate>>(`/production/${orderId}/updates`, data);
    return res.data;
  },

  async submitProof(data: SubmitDesignProofInput): Promise<ApiResponse<DesignProof>> {
    const res = await api.post<ApiResponse<DesignProof>>('/production/proofs', data);
    return res.data;
  },

  async reviewProof(proofId: string, data: ReviewDesignProofInput): Promise<ApiResponse<DesignProof>> {
    const res = await api.put<ApiResponse<DesignProof>>(`/production/proofs/${proofId}/review`, data);
    return res.data;
  },
};

