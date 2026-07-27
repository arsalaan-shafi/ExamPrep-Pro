import { SectionType } from './exam.types';

export type NumQuestionType = 'MCQ' | 'DROPDOWN';
export type SpokenTaskType = 'READ_ALOUD' | 'LISTEN_REPEAT' | 'FREE_SPEECH' | 'LISTENING_COMPREHENSION';

export interface BaseQuestion {
  id: string;
  sectionId: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface VideoQuestion extends BaseQuestion {
  text: string;
  prepSeconds: number;
  recordSeconds: number;
}

export interface SJTOption {
  id: string;
  questionId: string;
  label: string;
  text: string;
  order: number;
}

export interface SJTQuestion extends BaseQuestion {
  scenario: string;
  options: SJTOption[];
}

export interface NumOption {
  id: string;
  questionId: string;
  text: string;
  isCorrect?: boolean;
  order: number;
  blankIndex?: number | null;
}

export interface NumQuestion extends BaseQuestion {
  type: NumQuestionType;
  text: string;
  tableData?: Record<string, unknown> | null;
  options: NumOption[];
}

export interface SpokenQuestion extends BaseQuestion {
  type: SpokenTaskType;
  prompt: string;
  audioPromptPath?: string | null;
  prepSeconds: number;
  recordSeconds: number;
  maxAudioPlays?: number | null;
}

export type Question = VideoQuestion | SJTQuestion | NumQuestion | SpokenQuestion;
