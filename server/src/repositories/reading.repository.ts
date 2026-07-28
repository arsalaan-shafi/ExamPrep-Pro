import { prisma } from '../lib/prisma';
import { DatabaseError } from '../utils/errors';
import { ReadingPassage, ReadingQuestion, ReadingOption, ReadingAttempt, ReadingAnswer } from '@prisma/client';

export class ReadingRepository {
  async findRandomPublishedPassage(sectionId?: string | null): Promise<(ReadingPassage & { questions: (ReadingQuestion & { options: ReadingOption[] })[] }) | null> {
    try {
      const whereCondition = {
        isPublished: true,
        ...(sectionId ? { sectionId } : {}),
      };

      const passages = await prisma.readingPassage.findMany({
        where: whereCondition,
        include: {
          questions: {
            orderBy: { order: 'asc' },
            include: {
              options: { orderBy: { order: 'asc' } },
            },
          },
        },
      });

      if (passages.length === 0) {
        // Fallback: pick any published passage regardless of sectionId
        const allPublished = await prisma.readingPassage.findMany({
          where: { isPublished: true },
          include: {
            questions: {
              orderBy: { order: 'asc' },
              include: { options: { orderBy: { order: 'asc' } } },
            },
          },
        });
        if (allPublished.length === 0) return null;
        const randomIndex = Math.floor(Math.random() * allPublished.length);
        return allPublished[randomIndex];
      }

      const randomIndex = Math.floor(Math.random() * passages.length);
      return passages[randomIndex];
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch reading passage from database', err);
    }
  }

  async findPassageById(id: string): Promise<(ReadingPassage & { questions: (ReadingQuestion & { options: ReadingOption[] })[] }) | null> {
    try {
      return await prisma.readingPassage.findUnique({
        where: { id },
        include: {
          questions: {
            orderBy: { order: 'asc' },
            include: { options: { orderBy: { order: 'asc' } } },
          },
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch reading passage by ID', err);
    }
  }

  async findAttemptAnswers(attemptId: string, readingAttemptId: string): Promise<ReadingAnswer[]> {
    try {
      return await prisma.readingAnswer.findMany({
        where: { attemptId, readingAttemptId },
        include: { selectedOption: true, question: true },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch reading attempt answers', err);
    }
  }

  async saveCandidateAnswer(
    attemptId: string,
    readingAttemptId: string,
    questionId: string,
    selectedOptionId: string
  ): Promise<ReadingAnswer> {
    try {
      return await prisma.readingAnswer.upsert({
        where: { attemptId_questionId: { attemptId, questionId } },
        create: {
          attemptId,
          readingAttemptId,
          questionId,
          selectedOptionId,
        },
        update: {
          selectedOptionId,
          readingAttemptId,
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to save reading candidate answer', err);
    }
  }

  async findOrCreateReadingAttempt(attemptId: string, passageId: string): Promise<ReadingAttempt> {
    try {
      const existing = await prisma.readingAttempt.findUnique({
        where: { attemptId_passageId: { attemptId, passageId } },
      });
      if (existing) return existing;

      return await prisma.readingAttempt.create({
        data: {
          attemptId,
          passageId,
          score: 0,
          accuracy: 0,
          completionTimeSeconds: 0,
          unansweredCount: 0,
          totalQuestions: 0,
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to create or find reading attempt', err);
    }
  }

  async updateReadingAttempt(
    attemptId: string,
    passageId: string,
    data: {
      score: number;
      accuracy: number;
      completionTimeSeconds: number;
      unansweredCount: number;
      totalQuestions: number;
      answersJson?: any;
    }
  ): Promise<ReadingAttempt> {
    try {
      return await prisma.readingAttempt.upsert({
        where: { attemptId_passageId: { attemptId, passageId } },
        create: {
          attemptId,
          passageId,
          ...data,
        },
        update: data,
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to update reading attempt results', err);
    }
  }

  async findReadingAttemptByAttemptId(attemptId: string): Promise<(ReadingAttempt & { answers: ReadingAnswer[] }) | null> {
    try {
      return await prisma.readingAttempt.findFirst({
        where: { attemptId },
        include: { answers: { include: { selectedOption: true, question: true } } },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to find reading attempt by attemptId', err);
    }
  }

  // Admin CRUD Operations
  async findAllPassages(): Promise<(ReadingPassage & { questions: (ReadingQuestion & { options: ReadingOption[] })[] })[]> {
    try {
      return await prisma.readingPassage.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          questions: {
            orderBy: { order: 'asc' },
            include: { options: { orderBy: { order: 'asc' } } },
          },
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to list all reading passages', err);
    }
  }

  async createPassage(data: {
    title: string;
    category?: string;
    difficulty?: string;
    estimatedReadingTime?: number;
    body: string;
    isPublished?: boolean;
    sectionId?: string | null;
    questions?: {
      questionType: string;
      prompt: string;
      order?: number;
      options: { text: string; isCorrect: boolean; order?: number }[];
    }[];
  }): Promise<ReadingPassage> {
    try {
      return await prisma.readingPassage.create({
        data: {
          title: data.title,
          category: data.category || 'General',
          difficulty: data.difficulty || 'Medium',
          estimatedReadingTime: data.estimatedReadingTime || 3,
          body: data.body,
          isPublished: data.isPublished ?? true,
          sectionId: data.sectionId || null,
          questions: data.questions
            ? {
                create: data.questions.map((q, qIdx) => ({
                  questionType: q.questionType,
                  prompt: q.prompt,
                  order: q.order || qIdx + 1,
                  options: {
                    create: q.options.map((o, oIdx) => ({
                      text: o.text,
                      isCorrect: o.isCorrect,
                      order: o.order || oIdx + 1,
                    })),
                  },
                })),
              }
            : undefined,
        },
        include: {
          questions: {
            include: { options: true },
          },
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to create reading passage', err);
    }
  }

  async updatePassage(
    id: string,
    data: {
      title?: string;
      category?: string;
      difficulty?: string;
      estimatedReadingTime?: number;
      body?: string;
      isPublished?: boolean;
    }
  ): Promise<ReadingPassage> {
    try {
      return await prisma.readingPassage.update({
        where: { id },
        data,
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to update reading passage', err);
    }
  }

  async deletePassage(id: string): Promise<ReadingPassage> {
    try {
      return await prisma.readingPassage.delete({ where: { id } });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to delete reading passage', err);
    }
  }
}

export const readingRepository = new ReadingRepository();
