import { prisma } from '../lib/prisma';
import { DatabaseError } from '../utils/errors';
import { TypingPrompt, TypingAttempt } from '@prisma/client';

export class TypingRepository {
  async findRandomPublishedPrompt(sectionId?: string | null): Promise<TypingPrompt | null> {
    try {
      const prompts = await prisma.typingPrompt.findMany({
        where: {
          isPublished: true,
          ...(sectionId ? { sectionId } : {}),
        },
      });

      if (prompts.length === 0) {
        const allPublished = await prisma.typingPrompt.findMany({
          where: { isPublished: true },
        });
        if (allPublished.length === 0) return null;
        const randomIndex = Math.floor(Math.random() * allPublished.length);
        return allPublished[randomIndex];
      }

      const randomIndex = Math.floor(Math.random() * prompts.length);
      return prompts[randomIndex];
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch typing prompt', err);
    }
  }

  async findPromptById(id: string): Promise<TypingPrompt | null> {
    try {
      return await prisma.typingPrompt.findUnique({ where: { id } });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch typing prompt by ID', err);
    }
  }

  async findAttemptByAttemptId(attemptId: string): Promise<TypingAttempt | null> {
    try {
      return await prisma.typingAttempt.findFirst({
        where: { attemptId },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to find typing attempt by attemptId', err);
    }
  }

  async startOrGetTypingAttempt(attemptId: string, promptId: string): Promise<TypingAttempt> {
    try {
      const existing = await prisma.typingAttempt.findUnique({
        where: { attemptId_promptId: { attemptId, promptId } },
      });

      if (existing) {
        if (!existing.startTime) {
          return await prisma.typingAttempt.update({
            where: { id: existing.id },
            data: { startTime: new Date() },
          });
        }
        return existing;
      }

      return await prisma.typingAttempt.create({
        data: {
          attemptId,
          promptId,
          startTime: new Date(),
          typedText: '',
          draftText: '',
          wpm: 0,
          cpm: 0,
          accuracy: 0,
          totalWords: 0,
          totalCharacters: 0,
          aiStatus: 'PENDING_ANALYSIS',
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to start typing attempt', err);
    }
  }

  async autosaveDraft(attemptId: string, promptId: string, draftText: string): Promise<TypingAttempt> {
    try {
      return await prisma.typingAttempt.upsert({
        where: { attemptId_promptId: { attemptId, promptId } },
        create: {
          attemptId,
          promptId,
          startTime: new Date(),
          draftText,
          typedText: draftText,
          aiStatus: 'PENDING_ANALYSIS',
        },
        update: {
          draftText,
          typedText: draftText,
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to autosave typing draft', err);
    }
  }

  async finishTypingAttempt(
    attemptId: string,
    promptId: string,
    data: {
      typedText: string;
      finishTime: Date;
      durationSeconds: number;
      wpm: number;
      cpm: number;
      accuracy: number;
      totalWords: number;
      totalCharacters: number;
      grammarScore?: number | null;
      vocabularyRichness?: number | null;
      sentenceQuality?: number | null;
      aiStatus: string;
      completionPercent: number;
    }
  ): Promise<TypingAttempt> {
    try {
      return await prisma.typingAttempt.upsert({
        where: { attemptId_promptId: { attemptId, promptId } },
        create: {
          attemptId,
          promptId,
          startTime: new Date(Date.now() - data.durationSeconds * 1000),
          ...data,
        },
        update: {
          ...data,
          draftText: data.typedText,
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to finalize typing attempt', err);
    }
  }

  // Admin Prompt CRUD
  async findAllPrompts(): Promise<TypingPrompt[]> {
    try {
      return await prisma.typingPrompt.findMany({
        orderBy: { createdAt: 'desc' },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to list all typing prompts', err);
    }
  }

  async createPrompt(data: {
    title: string;
    category?: string;
    text: string;
    timeLimit?: number;
    isPublished?: boolean;
    sectionId?: string | null;
  }): Promise<TypingPrompt> {
    try {
      return await prisma.typingPrompt.create({
        data: {
          title: data.title,
          category: data.category || 'Technology',
          text: data.text,
          timeLimit: data.timeLimit || 600,
          isPublished: data.isPublished ?? true,
          sectionId: data.sectionId || null,
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to create typing prompt', err);
    }
  }

  async updatePrompt(
    id: string,
    data: {
      title?: string;
      category?: string;
      text?: string;
      timeLimit?: number;
      isPublished?: boolean;
    }
  ): Promise<TypingPrompt> {
    try {
      return await prisma.typingPrompt.update({
        where: { id },
        data,
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to update typing prompt', err);
    }
  }

  async deletePrompt(id: string): Promise<TypingPrompt> {
    try {
      return await prisma.typingPrompt.delete({ where: { id } });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to delete typing prompt', err);
    }
  }
}

export const typingRepository = new TypingRepository();
