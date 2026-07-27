import { apiClient } from './apiClient';

export interface SJTResponseParams {
  attemptId: string;
  questionId: string;
  bestOptionId: string;
  worstOptionId: string;
}

export interface NumericalResponseParams {
  attemptId: string;
  questionId: string;
  selectedOptionId: string;
}

export const responseApi = {
  saveSJT: (params: SJTResponseParams): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/responses/sjt', params),

  saveNumerical: (params: NumericalResponseParams): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/responses/numerical', params),

  uploadVideo: (attemptId: string, questionId: string, file: Blob): Promise<{ success: boolean; data: any }> => {
    const formData = new FormData();
    formData.append('attemptId', attemptId);
    formData.append('questionId', questionId);
    formData.append('file', file, `recording-${Date.now()}.webm`);

    return apiClient.post('/responses/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  uploadSpoken: (attemptId: string, questionId: string, file: Blob): Promise<{ success: boolean; data: any }> => {
    const formData = new FormData();
    formData.append('attemptId', attemptId);
    formData.append('questionId', questionId);
    formData.append('file', file, `spoken-${Date.now()}.webm`);

    return apiClient.post('/responses/spoken', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
