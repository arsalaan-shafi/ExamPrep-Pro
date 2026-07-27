import { apiClient } from './apiClient';

export interface AttemptSectionState {
  id: string;
  attemptId: string;
  sectionId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  startedAt: string | null;
  completedAt: string | null;
  section: {
    id: string;
    title: string;
    type: 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN';
    order: number;
    timeLimitSeconds: number | null;
  };
}

export interface AttemptState {
  id: string;
  userId: string;
  examId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  currentSectionId: string | null;
  startedAt: string | null;
  completedAt: string | null;
  attemptSections: AttemptSectionState[];
}

export interface TimerSyncState {
  attemptId: string;
  sectionId: string;
  serverTime: string;
  startedAt: string | null;
  timeLimitSeconds: number | null;
  remainingSeconds: number | null;
  isExpired: boolean;
}

export const attemptApi = {
  createAttempt: (examId: string): Promise<{ success: boolean; data: AttemptState }> =>
    apiClient.post('/attempts', { examId }),

  getAttempt: (attemptId: string): Promise<{ success: boolean; data: AttemptState }> =>
    apiClient.get(`/attempts/${attemptId}`),

  startSection: (attemptId: string, sectionId: string): Promise<{ success: boolean; data: AttemptSectionState }> =>
    apiClient.post(`/attempts/${attemptId}/sections/${sectionId}/start`),

  submitSection: (attemptId: string, sectionId: string): Promise<{ success: boolean; data: AttemptSectionState }> =>
    apiClient.post(`/attempts/${attemptId}/sections/${sectionId}/submit`),

  getTimerSync: (attemptId: string, sectionId: string): Promise<{ success: boolean; data: TimerSyncState }> =>
    apiClient.get(`/attempts/${attemptId}/sections/${sectionId}/timer-sync`),
};
