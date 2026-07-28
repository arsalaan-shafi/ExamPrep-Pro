import {
  ISpeechAnalysisProvider,
  IVideoAnalysisProvider,
  IReadingAnalysisProvider,
  IWritingAnalysisProvider,
  IIntegrityAnalysisProvider,
} from './aiProvider.interface';
import { communicationAiService, CommunicationEvaluationResult } from '../communicationAi.service';
import { videoAiService, VideoEvaluationResult } from '../videoAi.service';
import { readingAiService, ReadingAnalysisResult } from '../readingAi.service';
import { writingAiService, WritingAnalysisResult } from '../writingAi.service';
import { integrityEngineService, IntegritySummaryResult } from '../integrityEngine.service';
import { prisma } from '../../../lib/prisma';

export class DefaultAiProvider
  implements
    ISpeechAnalysisProvider,
    IVideoAnalysisProvider,
    IReadingAnalysisProvider,
    IWritingAnalysisProvider,
    IIntegrityAnalysisProvider {
  public async analyzeSpeech(attemptId: string): Promise<CommunicationEvaluationResult> {
    const aiAnalysis = await this.getOrCreateAiAnalysis(attemptId);
    return communicationAiService.evaluateSpokenResponse(attemptId, aiAnalysis.id);
  }

  public async analyzeVideo(attemptId: string): Promise<VideoEvaluationResult> {
    const aiAnalysis = await this.getOrCreateAiAnalysis(attemptId);
    return videoAiService.evaluateVideoResponse(attemptId, aiAnalysis.id);
  }

  public async analyzeReading(attemptId: string): Promise<ReadingAnalysisResult> {
    const aiAnalysis = await this.getOrCreateAiAnalysis(attemptId);
    return readingAiService.evaluateReadingAttempt(attemptId, aiAnalysis.id);
  }

  public async analyzeWriting(attemptId: string): Promise<WritingAnalysisResult> {
    const aiAnalysis = await this.getOrCreateAiAnalysis(attemptId);
    return writingAiService.evaluateWritingAttempt(attemptId, aiAnalysis.id);
  }

  public async analyzeIntegrity(attemptId: string): Promise<IntegritySummaryResult> {
    return integrityEngineService.evaluateIntegritySummary(attemptId);
  }

  private async getOrCreateAiAnalysis(attemptId: string) {
    let ai = await prisma.aIAnalysis.findUnique({ where: { attemptId } });
    if (!ai) {
      ai = await prisma.aIAnalysis.create({
        data: {
          attemptId,
          status: 'PENDING',
        },
      });
    }
    return ai;
  }
}
