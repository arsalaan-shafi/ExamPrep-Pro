import { apiClient } from './apiClient';

export interface CandidateExamItem {
  id: string;
  title: string;
  description: string | null;
  sectionCount: number;
  attemptStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  attemptId: string | null;
  createdAt: string;
}

export interface ExamSectionItem {
  id: string;
  type: 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN';
  title: string;
  order: number;
  timeLimitSeconds: number | null;
}

export interface CandidateExamDetail {
  id: string;
  title: string;
  description: string | null;
  sections: ExamSectionItem[];
  userAttempt: {
    id: string;
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
    currentSectionId: string | null;
  } | null;
}

export const examApi = {
  getExams: (): Promise<{ success: boolean; data: CandidateExamItem[] }> =>
    apiClient.get('/candidate/exams'),

  getExamById: (examId: string): Promise<{ success: boolean; data: CandidateExamDetail }> =>
    apiClient.get(`/candidate/exams/${examId}`),
};
