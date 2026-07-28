import { adminApiClient } from './adminApiClient';

export interface ReadingOptionAdmin {
  id?: string;
  text: string;
  isCorrect: boolean;
  order?: number;
}

export interface ReadingQuestionAdmin {
  id?: string;
  questionType: string;
  prompt: string;
  order?: number;
  options: ReadingOptionAdmin[];
}

export interface ReadingPassageAdmin {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  estimatedReadingTime: number;
  body: string;
  isPublished: boolean;
  createdAt?: string;
  questions?: ReadingQuestionAdmin[];
}

export const adminPassageApi = {
  getPassages: (): Promise<{ success: boolean; data: ReadingPassageAdmin[] }> =>
    adminApiClient.get('/admin/passages'),

  createPassage: (passageData: {
    title: string;
    category?: string;
    difficulty?: string;
    estimatedReadingTime?: number;
    body: string;
    isPublished?: boolean;
    questions?: ReadingQuestionAdmin[];
  }): Promise<{ success: boolean; data: ReadingPassageAdmin }> =>
    adminApiClient.post('/admin/passages', passageData),

  updatePassage: (
    id: string,
    passageData: Partial<ReadingPassageAdmin>
  ): Promise<{ success: boolean; data: ReadingPassageAdmin }> =>
    adminApiClient.put(`/admin/passages/${id}`, passageData),

  deletePassage: (id: string): Promise<{ success: boolean; data: ReadingPassageAdmin }> =>
    adminApiClient.delete(`/admin/passages/${id}`),
};
