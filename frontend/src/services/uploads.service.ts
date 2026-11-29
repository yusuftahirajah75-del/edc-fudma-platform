import api from '../lib/api';
import { ApiResponse, UploadedFileResponse } from '../types';

export const uploadsService = {
  async uploadFile(file: File, accessRole: 'PUBLIC' | 'AUTHENTICATED' = 'PUBLIC'): Promise<ApiResponse<UploadedFileResponse>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('accessRole', accessRole);

    const res = await api.post<ApiResponse<UploadedFileResponse>>('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
};

