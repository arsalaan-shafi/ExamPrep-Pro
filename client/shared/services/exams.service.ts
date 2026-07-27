import { apiClient } from './client';
import { Exam } from '../types/exam.types';
import { ApiResponse } from '../types/api.types';

export const examsService = {
  async getExams(): Promise<Exam[]> {
    const response = await apiClient.get<ApiResponse<Exam[]>>('/exams');
    return response.data.data || [];
  },
  async getExamById(id: string): Promise<Exam> {
    const response = await apiClient.get<ApiResponse<Exam>>(`/exams/${id}`);
    if (!response.data.data) throw new Error('Exam not found');
    return response.data.data;
  },
};
