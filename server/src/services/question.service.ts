import { questionRepository } from '../repositories/question.repository';
import { prisma } from '../lib/prisma';
import { NotFoundError } from '../utils/errors';

export class QuestionService {
  async getSectionQuestions(sectionId: string) {
    const section = await prisma.section.findUnique({ where: { id: sectionId } });
    if (!section) throw new NotFoundError('Section not found');

    const questions = await questionRepository.findBySectionId(sectionId, section.type);
    return {
      sectionId: section.id,
      type: section.type,
      title: section.title,
      timeLimitSeconds: section.timeLimitSeconds,
      questions,
    };
  }
}

export const questionService = new QuestionService();
