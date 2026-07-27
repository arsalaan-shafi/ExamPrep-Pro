import { apiClient } from './client';
import { Question } from '../types/question.types';
import { ApiResponse } from '../types/api.types';

export const questionsService = {
  async getSectionQuestions(sectionId: string): Promise<Question[]> {
    const response = await apiClient.get<ApiResponse<{ questions: Question[] }>>(`/sections/${sectionId}/questions`);
    return response.data.data?.questions || [];
  },
};
