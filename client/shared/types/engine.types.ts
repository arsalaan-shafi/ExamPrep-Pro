import { Question } from './question.types';
import { ResponseMap, SavedResponse } from './response.types';
import { SectionType } from './exam.types';

export type EnginePhase =
  | 'LOADING'
  | 'CONSENT'
  | 'INSTRUCTIONS'
  | 'DEVICE_CHECK'
  | 'PREPARING'
  | 'RECORDING'
  | 'UPLOADING'
  | 'REVIEW'
  | 'SUBMITTING'
  | 'COMPLETE'
  | 'ERROR';

export interface NavigatorEntry {
  questionId: string;
  index: number;
  isAnswered: boolean;
}

export interface TimerState {
  totalSeconds: number;
  remainingSeconds: number;
  startedAt: string | null;
  isRunning: boolean;
  isExpired: boolean;
  lastSyncedAt?: string;
}

export interface UploadQueueItem {
  id: string;
  questionId: string;
  blob: Blob;
  mimeType: string;
  retryCount: number;
  status: 'queued' | 'uploading' | 'failed' | 'retrying' | 'completed';
  error?: string;
}

export interface AssessmentEvent {
  id: string;
  attemptId: string;
  sectionId?: string;
  questionId?: string;
  type: string;
  payload?: Record<string, unknown>;
  timestamp: string;
}

export interface EngineState {
  phase: EnginePhase;
  error: string | null;
  examId: string;
  sectionId: string;
  attemptId: string;
  sectionType: SectionType;
  questions: Question[];
  savedResponses: ResponseMap;
  currentQuestionIndex: number;
  navigator: NavigatorEntry[];
  timer: TimerState;
  uploadQueue: UploadQueueItem[];
  isAutosaving: boolean;
  autosaveError: string | null;
  isRecoveredSession: boolean;
}

export interface ModuleProps {
  sectionId: string;
  attemptId: string;
  sectionType: SectionType;
  currentQuestion: Question;
  questionIndex: number;
  totalQuestions: number;
  savedResponse?: SavedResponse;
  navigatorState: NavigatorEntry[];
  onAnswer: (questionId: string, responseData: unknown) => void;
  onNavigate: (index: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onModuleComplete: () => void;
  onMediaRecorded?: (questionId: string, blob: Blob, mimeType: string) => Promise<void>;
}
