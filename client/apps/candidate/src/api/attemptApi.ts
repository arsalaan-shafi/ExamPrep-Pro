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
    type: 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN' | 'READING' | 'TYPING';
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

export interface GlobalTimerState {
  attemptId: string;
  serverTime: string;
  startedAt: string | null;
  totalLimitSeconds: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  isExpired: boolean;
  status: string;
}

export interface ReadingQuestionData {
  id: string;
  prompt: string;
  questionType: string;
  order: number;
  options: { id: string; text: string; order: number }[];
}

export interface ReadingPassageData {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  estimatedReadingTime: number;
  body: string;
  questions: ReadingQuestionData[];
}

export interface ReadingModuleState {
  passage: ReadingPassageData;
  savedAnswers: Record<string, string>;
  isSubmitted: boolean;
  existingScore?: {
    score: number;
    accuracy: number;
    completionTimeSeconds: number;
    unansweredCount: number;
    totalQuestions: number;
  };
}

export interface TypingPromptData {
  id: string;
  title: string;
  category: string;
  text: string;
  timeLimit: number;
}

export interface TypingAttemptState {
  id: string;
  startTime: string | null;
  draftText: string;
  typedText: string;
  wpm: number;
  cpm: number;
  accuracy: number;
  totalWords: number;
  totalCharacters: number;
  grammarScore: number | null;
  vocabularyRichness: number | null;
  sentenceQuality: number | null;
  aiStatus: 'COMPLETED' | 'PENDING_ANALYSIS';
  isCompleted: boolean;
}

export interface AttemptSummaryMetrics {
  numericalScore: number;
  sjtScore: number;
  readingScore: number;
  readingAccuracy: number;
  readingCompletionTimeSeconds: number;
  typingWpm: number;
  typingCpm: number;
  typingAccuracy: number;
  typingTotalWords: number;
  typingTotalCharacters: number;
  typingGrammarScore: number | null;
  typingVocabularyRichness: number | null;
  typingSentenceQuality: number | null;
  typingAiStatus: string;
}

export interface AttemptSummaryState {
  attemptId: string;
  status: string;
  startedAt: string;
  completedAt: string;
  metrics: AttemptSummaryMetrics;
}

export interface FinalAiReportData {
  attemptId: string;
  status: string;
  overallScore: number;
  numericalScore: number;
  sjtScore: number;
  readingScore: number;
  typingScore: number;
  writingScore: number;
  spokenScore: number;
  videoScore: number;
  communicationScore: number;
  professionalPresence: number;
  confidenceScore: number;
  integrityScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  timeManagementScore: number;
  hiringReadiness: string;
  strengths: string[];
  weaknesses: string[];
  improvementPlan: string[];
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

  submitAttempt: (attemptId: string): Promise<{ success: boolean; data: AttemptState }> =>
    apiClient.post(`/attempts/${attemptId}/submit`),

  getTimerSync: (attemptId: string, sectionId: string): Promise<{ success: boolean; data: TimerSyncState }> =>
    apiClient.get(`/attempts/${attemptId}/sections/${sectionId}/timer-sync`),

  // Server-Authoritative Global Timer APIs
  getGlobalTimerSync: (attemptId: string): Promise<{ success: boolean; data: GlobalTimerState }> =>
    apiClient.get(`/attempts/${attemptId}/timer`),

  postGlobalTimerSync: (attemptId: string): Promise<{ success: boolean; data: GlobalTimerState }> =>
    apiClient.post(`/attempts/${attemptId}/timer/sync`, {}),

  autoSubmitAttempt: (attemptId: string): Promise<{ success: boolean; data: any }> =>
    apiClient.post(`/attempts/${attemptId}/auto-submit`, {}),

  // Reading Module APIs
  getReadingPassage: (attemptId: string, sectionId?: string): Promise<{ success: boolean; data: ReadingModuleState }> =>
    apiClient.get(`/reading/${attemptId}/passage${sectionId ? `?sectionId=${sectionId}` : ''}`),

  saveReadingAnswer: (
    attemptId: string,
    passageId: string,
    questionId: string,
    selectedOptionId: string
  ): Promise<{ success: boolean; data: { success: boolean; savedAnswerId: string } }> =>
    apiClient.post(`/reading/${attemptId}/answer`, { passageId, questionId, selectedOptionId }),

  submitReadingPassage: (
    attemptId: string,
    passageId: string,
    completionTimeSeconds: number
  ): Promise<{ success: boolean; data: any }> =>
    apiClient.post(`/reading/${attemptId}/submit`, { passageId, completionTimeSeconds }),

  // Typing Module APIs
  startTyping: (attemptId: string, sectionId?: string): Promise<{ success: boolean; data: { prompt: TypingPromptData; typingAttempt: TypingAttemptState } }> =>
    apiClient.post(`/typing/${attemptId}/start${sectionId ? `?sectionId=${sectionId}` : ''}`, {}),

  autosaveTypingDraft: (
    attemptId: string,
    promptId: string,
    draftText: string
  ): Promise<{ success: boolean; data: { success: boolean; updatedAt: string; draftLength: number } }> =>
    apiClient.post(`/typing/${attemptId}/autosave`, { promptId, draftText }),

  finishTyping: (
    attemptId: string,
    promptId: string,
    typedText: string
  ): Promise<{ success: boolean; data: any }> =>
    apiClient.post(`/typing/${attemptId}/submit`, { promptId, typedText }),

  // Real DB Attempt Summary for Completion Page
  getAttemptSummary: (attemptId: string): Promise<{ success: boolean; data: AttemptSummaryState }> =>
    apiClient.get(`/attempts/${attemptId}/summary`),

  // Proctoring & AI Evaluation Endpoints
  logProctoringEvent: (attemptId: string, eventType: string, details?: string): Promise<{ success: boolean; data: any }> =>
    apiClient.post(`/proctoring/${attemptId}/event`, { eventType, details }),

  getIntegritySummary: (attemptId: string): Promise<{ success: boolean; data: any }> =>
    apiClient.get(`/proctoring/${attemptId}/integrity`),

  getFinalAiReport: (attemptId: string): Promise<{ success: boolean; data: FinalAiReportData }> =>
    apiClient.get(`/ai/${attemptId}/report`),
};
