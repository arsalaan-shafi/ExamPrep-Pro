import { adminApiClient } from './adminApiClient';

export interface AdminSectionItem {
  id: string;
  examId: string;
  type: 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN';
  title: string;
  order: number;
  timeLimitSeconds: number | null;
}

export interface AdminExamItem {
  id: string;
  title: string;
  description: string | null;
  isPublished: boolean;
  sections: AdminSectionItem[];
  createdAt: string;
  updatedAt: string;
}

export const adminExamApi = {
  getExams: (): Promise<{ success: boolean; data: AdminExamItem[] }> =>
    adminApiClient.get('/admin/exams'),

  createExam: (data: { title: string; description?: string; isPublished?: boolean }): Promise<{ success: boolean; data: AdminExamItem }> =>
    adminApiClient.post('/admin/exams', data),

  updateExam: (examId: string, data: { title?: string; description?: string; isPublished?: boolean }): Promise<{ success: boolean; data: AdminExamItem }> =>
    adminApiClient.put(`/admin/exams/${examId}`, data),

  deleteExam: (examId: string): Promise<{ success: boolean; data: AdminExamItem }> =>
    adminApiClient.delete(`/admin/exams/${examId}`),

  createSection: (data: { examId: string; type: 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN'; title: string; order: number; timeLimitSeconds?: number }): Promise<{ success: boolean; data: AdminSectionItem }> =>
    adminApiClient.post('/admin/sections', data),

  updateSection: (sectionId: string, data: { title?: string; order?: number; timeLimitSeconds?: number }): Promise<{ success: boolean; data: AdminSectionItem }> =>
    adminApiClient.put(`/admin/sections/${sectionId}`, data),

  deleteSection: (sectionId: string): Promise<{ success: boolean; data: any }> =>
    adminApiClient.delete(`/admin/sections/${sectionId}`),
};
