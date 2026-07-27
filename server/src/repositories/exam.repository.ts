import { Exam, Section, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { DatabaseError, NotFoundError } from '../utils/errors';

export type ExamWithSections = Exam & { sections: Section[] };

export class ExamRepository {
  async findById(id: string): Promise<ExamWithSections | null> {
    try {
      return await prisma.exam.findFirst({
        where: { id, deletedAt: null },
        include: { sections: { orderBy: { order: 'asc' } } },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch exam by ID', err);
    }
  }

  async findByIdOrThrow(id: string): Promise<ExamWithSections> {
    const exam = await this.findById(id);
    if (!exam) throw new NotFoundError('Exam not found');
    return exam;
  }

  async findPublished(): Promise<ExamWithSections[]> {
    try {
      return await prisma.exam.findMany({
        where: { isPublished: true, deletedAt: null },
        include: { sections: { orderBy: { order: 'asc' } } },
        orderBy: { createdAt: 'desc' },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch published exams', err);
    }
  }

  async findPublishedById(id: string): Promise<ExamWithSections | null> {
    try {
      return await prisma.exam.findFirst({
        where: { id, isPublished: true, deletedAt: null },
        include: { sections: { orderBy: { order: 'asc' } } },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch published exam', err);
    }
  }

  async create(data: Prisma.ExamCreateInput): Promise<Exam> {
    try {
      return await prisma.exam.create({ data });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to create exam', err);
    }
  }
}

export const examRepository = new ExamRepository();
