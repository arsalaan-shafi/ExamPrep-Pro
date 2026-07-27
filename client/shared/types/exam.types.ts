export type SectionType = 'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN';

export interface Section {
  id: string;
  examId: string;
  type: SectionType;
  title: string;
  order: number;
  timeLimitSeconds: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string | null;
  isPublished: boolean;
  sections?: Section[];
  createdAt?: string;
  updatedAt?: string;
}
