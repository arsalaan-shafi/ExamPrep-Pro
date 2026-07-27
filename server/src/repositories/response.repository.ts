import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { DatabaseError } from '../utils/errors';

export class ResponseRepository {
  async saveSJT(data: Prisma.SJTResponseCreateInput): Promise<unknown> {
    try {
      return await prisma.sJTResponse.upsert({
        where: { attemptId_questionId: { attemptId: data.attempt.connect!.id!, questionId: data.question.connect!.id! } },
        update: { bestOptionId: data.bestOption.connect!.id!, worstOptionId: data.worstOption.connect!.id! },
        create: data,
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to save SJT response', err);
    }
  }

  async saveNumerical(data: Prisma.NumResponseCreateInput): Promise<unknown> {
    try {
      return await prisma.numResponse.upsert({
        where: { attemptId_questionId: { attemptId: data.attempt.connect!.id!, questionId: data.question.connect!.id! } },
        update: { selectedOptionId: data.selectedOption.connect!.id! },
        create: data,
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to save Numerical response', err);
    }
  }
}

export const responseRepository = new ResponseRepository();
