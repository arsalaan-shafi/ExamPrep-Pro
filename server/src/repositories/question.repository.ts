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
        default:
          return [];
      }
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch questions for section', err);
    }
  }
}

export const questionRepository = new QuestionRepository();
