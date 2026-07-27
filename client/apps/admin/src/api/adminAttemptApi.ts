import { adminApiClient } from './adminApiClient';

export interface AdminAttemptItem {
  id: string;
  userId: string;
  examId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  currentSectionId: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  user: { id: string; email: string; name: string };
  exam: { id: string; title: string };
  attemptSections: Array<{
    id: string;
    sectionId: string;
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
    section: { id: string; title: string; type: 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN' };
  }>;
}

export const adminAttemptApi = {
  getAttempts: (): Promise<{ success: boolean; data: AdminAttemptItem[] }> =>
    adminApiClient.get('/admin/attempts'),

  getAttemptDetails: (attemptId: string): Promise<{ success: boolean; data: any }> =>
    adminApiClient.get(`/admin/attempts/${attemptId}`),
};
