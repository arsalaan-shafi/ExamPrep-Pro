import { apiClient } from './apiClient';

export interface VideoQuestionItem {
  id: string;
  sectionId: string;
  text: string;
  prepSeconds: number;
  recordSeconds: number;
  order: number;
}

export interface SJTOptionItem {
  id: string;
  label: string;
  text: string;
  order: number;
}

export interface SJTQuestionItem {
  id: string;
  sectionId: string;
  scenario: string;
  order: number;
  options: SJTOptionItem[];
}

export interface NumOptionItem {
  id: string;
  text: string;
  order: number;
}

export interface NumQuestionItem {
  id: string;
  sectionId: string;
  type: 'MULTIPLE_CHOICE' | 'DATA_INTERPRETATION';
  text: string;
  tableData: any | null;
  order: number;
  options: NumOptionItem[];
}

export interface SpokenQuestionItem {
  id: string;
  sectionId: string;
  type: 'READ_ALOUD' | 'LISTEN_AND_REPEAT' | 'OPEN_SPOKEN';
  prompt: string;
  audioPromptPath: string | null;
  prepSeconds: number;
  recordSeconds: number;
  maxAudioPlays: number;
  order: number;
}

export interface SectionQuestionsResponse {
  sectionId: string;
  type: 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN' | 'READING' | 'TYPING';
  title: string;
  timeLimitSeconds: number | null;
  questions: any[];
}

export const questionApi = {
  getSectionQuestions: (sectionId: string): Promise<{ success: boolean; data: SectionQuestionsResponse }> =>
    apiClient.get(`/sections/${sectionId}/questions`),
};
