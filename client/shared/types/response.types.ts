export interface VideoResponse {
  id: string;
  attemptId: string;
  questionId: string;
  filePath: string;
  mimeType?: string;
  uploadedAt: string;
}

export interface SJTResponse {
  id: string;
  attemptId: string;
  questionId: string;
  bestOptionId: string;
  worstOptionId: string;
}

export interface NumResponse {
  id: string;
  attemptId: string;
  questionId: string;
  selectedOptionId: string;
}

export interface SpokenResponse {
  id: string;
  attemptId: string;
  questionId: string;
  filePath: string;
  mimeType?: string;
  uploadedAt: string;
}

export type SavedResponse = VideoResponse | SJTResponse | NumResponse | SpokenResponse;
export type ResponseMap = Record<string, SavedResponse>;
