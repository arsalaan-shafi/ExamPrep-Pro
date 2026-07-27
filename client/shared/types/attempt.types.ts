import { SectionType } from './exam.types';

export type AttemptStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface AttemptSection {
  id: string;
  attemptId: string;
  sectionId: string;
  status: AttemptStatus;
  startedAt: string | null;
  completedAt: string | null;
  consentedAt: string | null;
  lastQuestionIndex: number;
  timeLimitSeconds?: number | null;
  remainingSeconds?: number | null;
}

export interface Attempt {
  id: string;
  userId: string;
  examId: string;
  status: AttemptStatus;
  currentSectionId: string | null;
  startedAt: string | null;
  completedAt: string | null;
  consentedAt: string | null;
  sections?: AttemptSection[];
}
