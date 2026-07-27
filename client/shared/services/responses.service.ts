import { apiClient } from './client';
import { ApiResponse } from '../types/api.types';

export const responsesService = {
  async saveResponse(endpoint: string, payload: unknown): Promise<unknown> {
    const response = await apiClient.post<ApiResponse>(`/responses/${endpoint}`, payload);
    return response.data.data;
  },
  async uploadMedia(endpoint: string, formData: FormData): Promise<unknown> {
    const response = await apiClient.post<ApiResponse>(`/responses/${endpoint}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },
};
