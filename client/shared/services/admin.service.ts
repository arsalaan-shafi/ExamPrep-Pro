import { apiClient } from './client';
import { Exam } from '../types/exam.types';
import { User } from '../types/auth.types';
import { Attempt } from '../types/attempt.types';
import { ApiResponse } from '../types/api.types';

export const adminService = {
  async getExams(): Promise<Exam[]> {
    const response = await apiClient.get<ApiResponse<Exam[]>>('/admin/exams');
    return response.data.data || [];
  },
  async getUsers(): Promise<User[]> {
    const response = await apiClient.get<ApiResponse<User[]>>('/admin/users');
    return response.data.data || [];
  },
  async getAttempts(): Promise<Attempt[]> {
    const response = await apiClient.get<ApiResponse<Attempt[]>>('/admin/attempts');
    return response.data.data || [];
  },
};
