import { SectionType } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { DatabaseError } from '../utils/errors';

export class QuestionRepository {
  async findBySectionId(sectionId: string, sectionType: SectionType): Promise<unknown[]> {
    try {
      switch (sectionType) {
        case 'VIDEO':
          return await prisma.videoQuestion.findMany({ where: { sectionId }, orderBy: { order: 'asc' } });
        case 'SJT':
          return await prisma.sJTQuestion.findMany({
            where: { sectionId },
            include: { options: { orderBy: { order: 'asc' } } },
            orderBy: { order: 'asc' },
          });
        case 'NUMERICAL':
          return await prisma.numQuestion.findMany({
            where: { sectionId },
            include: { options: { orderBy: { order: 'asc' } } },
            orderBy: { order: 'asc' },
          });
        case 'SPOKEN':
          return await prisma.spokenQuestion.findMany({ where: { sectionId }, orderBy: { order: 'asc' } });
        case 'READING': {
          const passage = await prisma.readingPassage.findFirst({
            where: { isPublished: true },
            include: { questions: { include: { options: true } } },
          });
          return passage ? passage.questions : [];
        }
        case 'TYPING': {
          const prompt = await prisma.typingPrompt.findFirst({
            where: { isPublished: true },
          });
          return prompt ? [{ id: prompt.id, prompt: prompt.text, title: prompt.title }] : [];
        }
        default:
          return [];
      }
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch questions for section', err);
    }
  }
}

export const questionRepository = new QuestionRepository();
