import { Attempt, AttemptSection, AttemptStatus, Section, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { DatabaseError, NotFoundError } from '../utils/errors';

export type AttemptSectionWithSection = AttemptSection & { section: Section };
export type AttemptWithSections = Attempt & { attemptSections: AttemptSectionWithSection[] };

export class AttemptRepository {
  async findById(id: string): Promise<AttemptWithSections | null> {
    try {
      return await prisma.attempt.findUnique({
        where: { id },
        include: {
          attemptSections: { include: { section: true } },
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch attempt by ID', err);
    }
  }

  async findByIdOrThrow(id: string): Promise<AttemptWithSections> {
    const attempt = await this.findById(id);
    if (!attempt) throw new NotFoundError('Attempt not found');
    return attempt;
  }

  async findByUserAndExam(userId: string, examId: string): Promise<AttemptWithSections | null> {
    try {
      return await prisma.attempt.findUnique({
        where: { userId_examId: { userId, examId } },
        include: { attemptSections: { include: { section: true } } },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch user attempt', err);
    }
  }

  async createAttemptWithSections(userId: string, examId: string, sectionIds: string[]): Promise<AttemptWithSections> {
    try {
      return await prisma.$transaction(async (tx) => {
        const attempt = await tx.attempt.create({
          data: {
            userId,
            examId,
            status: AttemptStatus.NOT_STARTED,
            currentSectionId: sectionIds[0] || null,
          },
        });

        if (sectionIds.length > 0) {
          await tx.attemptSection.createMany({
            data: sectionIds.map((sectionId) => ({
              attemptId: attempt.id,
              sectionId,
              status: AttemptStatus.NOT_STARTED,
            })),
          });
        }

        return tx.attempt.findUniqueOrThrow({
          where: { id: attempt.id },
          include: { attemptSections: { include: { section: true } } },
        });
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to initialize attempt with sections', err);
    }
  }

  async updateAttemptStatus(attemptId: string, status: AttemptStatus, currentSectionId?: string | null): Promise<Attempt> {
    try {
      return await prisma.attempt.update({
        where: { id: attemptId },
        data: {
          status,
          ...(currentSectionId !== undefined ? { currentSectionId } : {}),
          ...(status === AttemptStatus.IN_PROGRESS && !(await this.isStarted(attemptId)) ? { startedAt: new Date() } : {}),
          ...(status === AttemptStatus.COMPLETED ? { completedAt: new Date() } : {}),
        },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to update attempt status', err);
    }
  }

  private async isStarted(attemptId: string): Promise<boolean> {
    const attempt = await prisma.attempt.findUnique({ where: { id: attemptId }, select: { startedAt: true } });
    return !!attempt?.startedAt;
  }

  async findAttemptSection(attemptId: string, sectionId: string): Promise<AttemptSectionWithSection | null> {
    try {
      return await prisma.attemptSection.findUnique({
        where: { attemptId_sectionId: { attemptId, sectionId } },
        include: { section: true },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch attempt section', err);
    }
  }

  async startAttemptSection(attemptId: string, sectionId: string): Promise<AttemptSectionWithSection> {
    try {
      const existing = await this.findAttemptSection(attemptId, sectionId);
      if (existing?.startedAt) return existing;

      return await prisma.attemptSection.update({
        where: { attemptId_sectionId: { attemptId, sectionId } },
        data: {
          status: AttemptStatus.IN_PROGRESS,
          startedAt: new Date(),
        },
        include: { section: true },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to start attempt section', err);
    }
  }

  async submitAttemptSection(attemptId: string, sectionId: string): Promise<AttemptSectionWithSection> {
    try {
      return await prisma.attemptSection.update({
        where: { attemptId_sectionId: { attemptId, sectionId } },
        data: {
          status: AttemptStatus.COMPLETED,
          completedAt: new Date(),
        },
        include: { section: true },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to submit attempt section', err);
    }
  }
}

export const attemptRepository = new AttemptRepository();
