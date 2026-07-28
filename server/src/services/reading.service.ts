import { readingRepository } from '../repositories/reading.repository';
import { attemptRepository } from '../repositories/attempt.repository';
import { AuthorizationError, NotFoundError, ValidationError } from '../utils/errors';

export class ReadingService {
  async getRandomPassage(userId: string, attemptId: string, sectionId?: string | null) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to access this attempt');
    }

    let passage = await readingRepository.findRandomPublishedPassage(sectionId);
    if (!passage) {
      throw new NotFoundError('No published reading passage available in database');
    }

    // Initialize or fetch reading attempt record
    const readingAttempt = await readingRepository.findOrCreateReadingAttempt(attemptId, passage.id);

    // Fetch existing candidate answers for this reading attempt
    const existingAnswers = await readingRepository.findAttemptAnswers(attemptId, readingAttempt.id);
    const answersMap: Record<string, string> = {};
    existingAnswers.forEach((a) => {
      answersMap[a.questionId] = a.selectedOptionId;
    });

    // Strip isCorrect from questions before returning to candidate frontend
    const sanitizedQuestions = passage.questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      questionType: q.questionType,
      order: q.order,
      options: q.options.map((o) => ({
        id: o.id,
        text: o.text,
        order: o.order,
      })),
    }));

    return {
      passage: {
        id: passage.id,
        title: passage.title,
        category: passage.category,
        difficulty: passage.difficulty,
        estimatedReadingTime: passage.estimatedReadingTime,
        body: passage.body,
        questions: sanitizedQuestions,
      },
      savedAnswers: answersMap,
      isSubmitted: readingAttempt.score > 0 || readingAttempt.completionTimeSeconds > 0,
      existingScore: readingAttempt,
    };
  }

  async saveAnswer(
    userId: string,
    attemptId: string,
    passageId: string,
    questionId: string,
    selectedOptionId: string
  ) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to update this attempt');
    }

    const readingAttempt = await readingRepository.findOrCreateReadingAttempt(attemptId, passageId);
    const saved = await readingRepository.saveCandidateAnswer(
      attemptId,
      readingAttempt.id,
      questionId,
      selectedOptionId
    );

    return { success: true, savedAnswerId: saved.id };
  }

  async submitPassage(
    userId: string,
    attemptId: string,
    passageId: string,
    completionTimeSeconds: number = 0
  ) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to submit this attempt');
    }

    const passage = await readingRepository.findPassageById(passageId);
    if (!passage) {
      throw new NotFoundError('Reading passage not found');
    }

    const readingAttempt = await readingRepository.findOrCreateReadingAttempt(attemptId, passageId);
    const candidateAnswers = await readingRepository.findAttemptAnswers(attemptId, readingAttempt.id);

    const answerMap = new Map<string, string>();
    candidateAnswers.forEach((ca) => answerMap.set(ca.questionId, ca.selectedOptionId));

    let correctCount = 0;
    let answeredCount = 0;
    const totalQuestions = passage.questions.length;

    const answersDetail: Array<{ questionId: string; selectedOptionId: string | null; isCorrect: boolean }> = [];

    passage.questions.forEach((q) => {
      const selectedOptionId = answerMap.get(q.id) || null;
      const correctOption = q.options.find((o) => o.isCorrect);

      let isCorrect = false;
      if (selectedOptionId) {
        answeredCount++;
        if (correctOption && selectedOptionId === correctOption.id) {
          isCorrect = true;
          correctCount++;
        }
      }

      answersDetail.push({
        questionId: q.id,
        selectedOptionId,
        isCorrect,
      });
    });

    const unansweredCount = totalQuestions - answeredCount;
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    const updated = await readingRepository.updateReadingAttempt(attemptId, passageId, {
      score,
      accuracy,
      completionTimeSeconds,
      unansweredCount,
      totalQuestions,
      answersJson: answersDetail,
    });

    return {
      attemptId,
      passageId,
      score: updated.score,
      accuracy: updated.accuracy,
      completionTimeSeconds: updated.completionTimeSeconds,
      totalQuestions,
      answeredCount,
      unansweredCount,
      correctCount,
    };
  }
}

export const readingService = new ReadingService();
