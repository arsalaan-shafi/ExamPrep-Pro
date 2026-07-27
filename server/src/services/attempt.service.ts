import { attemptRepository } from '../repositories/attempt.repository';
import { examRepository } from '../repositories/exam.repository';
import { AuthorizationError, NotFoundError, ValidationError } from '../utils/errors';

export class AttemptService {
  async createOrGetAttempt(userId: string, examId: string) {
    const exam = await examRepository.findPublishedById(examId);
    if (!exam) throw new NotFoundError('Published exam not found');

    const existing = await attemptRepository.findByUserAndExam(userId, examId);
    if (existing) return existing;

    const sectionIds = exam.sections.map((s) => s.id);
    return await attemptRepository.createAttemptWithSections(userId, examId, sectionIds);
  }

  async getAttemptState(userId: string, attemptId: string) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to view this attempt');
    }
    return attempt;
  }

  async startSection(userId: string, attemptId: string, sectionId: string) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to modify this attempt');
    }

    if (attempt.status === 'NOT_STARTED') {
      await attemptRepository.updateAttemptStatus(attemptId, 'IN_PROGRESS', sectionId);
    }

    const attemptSection = await attemptRepository.startAttemptSection(attemptId, sectionId);
    return attemptSection;
  }

  async submitSection(userId: string, attemptId: string, sectionId: string) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to submit this section');
    }

    const submittedSection = await attemptRepository.submitAttemptSection(attemptId, sectionId);

    // Check if all sections are completed
    const updatedAttempt = await attemptRepository.findByIdOrThrow(attemptId);
    const allSectionsDone = updatedAttempt.attemptSections.every((as) => as.status === 'COMPLETED');

    if (allSectionsDone) {
      await attemptRepository.updateAttemptStatus(attemptId, 'COMPLETED', null);
    } else {
      // Advance currentSectionId to next section
      const nextSection = updatedAttempt.attemptSections.find((as) => as.status !== 'COMPLETED');
      if (nextSection) {
        await attemptRepository.updateAttemptStatus(attemptId, 'IN_PROGRESS', nextSection.sectionId);
      }
    }

    return submittedSection;
  }

  async getTimerSync(userId: string, attemptId: string, sectionId: string) {
    const attemptSection = await attemptRepository.findAttemptSection(attemptId, sectionId);
    if (!attemptSection) throw new NotFoundError('Attempt section not found');

    const startedAt = attemptSection.startedAt;
    const timeLimitSeconds = attemptSection.section.timeLimitSeconds;
    const serverTime = new Date().toISOString();

    let remainingSeconds: number | null = null;
    let isExpired = false;

    if (startedAt && timeLimitSeconds !== null) {
      const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
      remainingSeconds = Math.max(0, timeLimitSeconds - elapsed);
      if (remainingSeconds === 0) {
        isExpired = true;
      }
    }

    return {
      attemptId,
      sectionId,
      serverTime,
      startedAt: startedAt ? startedAt.toISOString() : null,
      timeLimitSeconds,
      remainingSeconds,
      isExpired,
    };
  }
}

export const attemptService = new AttemptService();
