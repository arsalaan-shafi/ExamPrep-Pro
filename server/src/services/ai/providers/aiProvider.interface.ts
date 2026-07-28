import { CommunicationEvaluationResult } from '../communicationAi.service';
import { VideoEvaluationResult } from '../videoAi.service';
import { ReadingAnalysisResult } from '../readingAi.service';
import { WritingAnalysisResult } from '../writingAi.service';
import { IntegritySummaryResult } from '../integrityEngine.service';

export interface ISpeechAnalysisProvider {
  analyzeSpeech(attemptId: string): Promise<CommunicationEvaluationResult>;
}

export interface IVideoAnalysisProvider {
  analyzeVideo(attemptId: string): Promise<VideoEvaluationResult>;
}

export interface IReadingAnalysisProvider {
  analyzeReading(attemptId: string): Promise<ReadingAnalysisResult>;
}

export interface IWritingAnalysisProvider {
  analyzeWriting(attemptId: string): Promise<WritingAnalysisResult>;
}

export interface IIntegrityAnalysisProvider {
  analyzeIntegrity(attemptId: string): Promise<IntegritySummaryResult>;
}
