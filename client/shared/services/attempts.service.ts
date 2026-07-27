import { apiClient } from './client';
import { Attempt } from '../types/attempt.types';
import { ApiResponse } from '../types/api.types';

export const attemptsService = {
  async getAttempt(id: string): Promise<Attempt> {
    const response = await apiClient.get<ApiResponse<Attempt>>(`/attempts/${id}`);
    if (!response.data.data) throw new Error('Attempt not found');
    return response.data.data;
  },
  async createAttempt(examId: string): Promise<Attempt> {
    const response = await apiClient.post<ApiResponse<Attempt>>('/attempts', { examId });
    if (!response.data.data) throw new Error('Failed to create attempt');
    return response.data.data;
  },
  async startSection(attemptId: string, sectionId: string): Promise<unknown> {
    const response = await apiClient.post<ApiResponse>(`/attempts/${attemptId}/sections/${sectionId}/start`);
    return response.data.data;
  },
  async submitSection(attemptId: string, sectionId: string): Promise<unknown> {
    const response = await apiClient.post<ApiResponse>(`/attempts/${attemptId}/sections/${sectionId}/submit`);
    return response.data.data;
  },
};
