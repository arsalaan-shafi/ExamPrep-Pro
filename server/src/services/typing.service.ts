import { typingRepository } from '../repositories/typing.repository';
import { attemptRepository } from '../repositories/attempt.repository';
import { typingScoringService } from './typingScoring.service';
import { AuthorizationError, NotFoundError } from '../utils/errors';

export class TypingService {
  async getPromptAndStart(userId: string, attemptId: string, sectionId?: string | null) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to access this attempt');
    }

    const prompt = await typingRepository.findRandomPublishedPrompt(sectionId);
    if (!prompt) {
      throw new NotFoundError('No published typing prompt available in database');
    }

    const typingAttempt = await typingRepository.startOrGetTypingAttempt(attemptId, prompt.id);

    return {
      prompt: {
        id: prompt.id,
        title: prompt.title,
        category: prompt.category,
        text: prompt.text,
        timeLimit: prompt.timeLimit,
      },
      typingAttempt: {
        id: typingAttempt.id,
        startTime: typingAttempt.startTime,
        draftText: typingAttempt.draftText || typingAttempt.typedText || '',
        typedText: typingAttempt.typedText || '',
        wpm: typingAttempt.wpm,
        cpm: typingAttempt.cpm,
        accuracy: typingAttempt.accuracy,
        totalWords: typingAttempt.totalWords,
        totalCharacters: typingAttempt.totalCharacters,
        grammarScore: typingAttempt.grammarScore,
        vocabularyRichness: typingAttempt.vocabularyRichness,
        sentenceQuality: typingAttempt.sentenceQuality,
        aiStatus: typingAttempt.aiStatus,
        isCompleted: typingAttempt.finishTime !== null,
      },
    };
  }

  async autosaveDraft(userId: string, attemptId: string, promptId: string, draftText: string) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to modify this attempt');
    }

    const updated = await typingRepository.autosaveDraft(attemptId, promptId, draftText);

    return {
      success: true,
      updatedAt: updated.createdAt,
      draftLength: (updated.draftText || '').length,
    };
  }

  async finishTyping(userId: string, attemptId: string, promptId: string, typedText: string) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to submit this attempt');
    }

    const prompt = await typingRepository.findPromptById(promptId);
    if (!prompt) {
      throw new NotFoundError('Typing prompt not found');
    }

    const existing = await typingRepository.findAttemptByAttemptId(attemptId);
    const startTime = existing?.startTime || new Date();
    const finishTime = new Date();

    const metrics = await typingScoringService.evaluateTypingAttempt(
      typedText,
      prompt.text,
      startTime,
      finishTime
    );

    const saved = await typingRepository.finishTypingAttempt(attemptId, promptId, {
      typedText,
      finishTime,
      durationSeconds: metrics.durationSeconds,
      wpm: metrics.wpm,
      cpm: metrics.cpm,
      accuracy: metrics.accuracy,
      totalWords: metrics.totalWords,
      totalCharacters: metrics.totalCharacters,
      grammarScore: metrics.grammarScore,
      vocabularyRichness: metrics.vocabularyRichness,
      sentenceQuality: metrics.sentenceQuality,
      aiStatus: metrics.aiStatus,
      completionPercent: metrics.completionPercent,
    });

    return {
      attemptId,
      promptId,
      wpm: saved.wpm,
      cpm: saved.cpm,
      accuracy: saved.accuracy,
      totalWords: saved.totalWords,
      totalCharacters: saved.totalCharacters,
      durationSeconds: saved.durationSeconds,
      grammarScore: saved.grammarScore,
      vocabularyRichness: saved.vocabularyRichness,
      sentenceQuality: saved.sentenceQuality,
      aiStatus: saved.aiStatus,
      isCompleted: true,
    };
  }
}

export const typingService = new TypingService();
