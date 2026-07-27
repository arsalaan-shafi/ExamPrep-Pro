import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { DatabaseError } from '../utils/errors';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export async function withTransaction<T>(fn: (tx: Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>) => Promise<T>): Promise<T> {
  try {
    return await prisma.$transaction(fn);
  } catch (err: unknown) {
    logger.error('Prisma Transaction Failed:', err);
    throw new DatabaseError('Transaction failed', err);
  }
}
