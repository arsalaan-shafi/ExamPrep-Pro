import { adminApiClient } from './adminApiClient';

export const adminQuestionApi = {
  createVideoQuestion: (data: { sectionId: string; text: string; prepSeconds?: number; recordSeconds?: number; order: number }): Promise<{ success: boolean; data: any }> =>
    adminApiClient.post('/admin/questions/video', data),

  createSJTQuestion: (data: { sectionId: string; scenario: string; order: number; options: { label: string; text: string; order: number }[] }): Promise<{ success: boolean; data: any }> =>
    adminApiClient.post('/admin/questions/sjt', data),

  createNumQuestion: (data: { sectionId: string; type: 'MULTIPLE_CHOICE' | 'DATA_INTERPRETATION'; text: string; tableData?: any; order: number; options: { text: string; isCorrect?: boolean; order: number }[] }): Promise<{ success: boolean; data: any }> =>
    adminApiClient.post('/admin/questions/numerical', data),

  createSpokenQuestion: (data: { sectionId: string; type: 'READ_ALOUD' | 'LISTEN_AND_REPEAT' | 'OPEN_SPOKEN'; prompt: string; audioPromptPath?: string; prepSeconds?: number; recordSeconds?: number; maxAudioPlays?: number; order: number }): Promise<{ success: boolean; data: any }> =>
    adminApiClient.post('/admin/questions/spoken', data),
};
