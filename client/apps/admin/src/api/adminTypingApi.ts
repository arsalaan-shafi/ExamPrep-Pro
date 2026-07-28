import { adminApiClient } from './adminApiClient';

export interface TypingPromptAdmin {
  id: string;
  title: string;
  category: string;
  text: string;
  timeLimit: number;
  isPublished: boolean;
  createdAt?: string;
}

export const adminTypingApi = {
  getPrompts: (): Promise<{ success: boolean; data: TypingPromptAdmin[] }> =>
    adminApiClient.get('/admin/typing-prompts'),

  createPrompt: (promptData: {
    title: string;
    category?: string;
    text: string;
    timeLimit?: number;
    isPublished?: boolean;
  }): Promise<{ success: boolean; data: TypingPromptAdmin }> =>
    adminApiClient.post('/admin/typing-prompts', promptData),

  updatePrompt: (
    id: string,
    promptData: Partial<TypingPromptAdmin>
  ): Promise<{ success: boolean; data: TypingPromptAdmin }> =>
    adminApiClient.put(`/admin/typing-prompts/${id}`, promptData),

  deletePrompt: (id: string): Promise<{ success: boolean; data: TypingPromptAdmin }> =>
    adminApiClient.delete(`/admin/typing-prompts/${id}`),
};
