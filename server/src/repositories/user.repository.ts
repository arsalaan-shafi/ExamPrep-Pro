import { User, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { DatabaseError, NotFoundError } from '../utils/errors';

export class UserRepository {
  async findById(id: string): Promise<User | null> {
    try {
      return await prisma.user.findFirst({
        where: { id, deletedAt: null },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch user by ID', err);
    }
  }

  async findByIdOrThrow(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      return await prisma.user.findFirst({
        where: { email, deletedAt: null },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch user by email', err);
    }
  }

  async findMany(): Promise<Omit<User, 'passwordHash'>[]> {
    try {
      return await prisma.user.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to fetch users list', err);
    }
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    try {
      return await prisma.user.create({ data });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to create user', err);
    }
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    try {
      return await prisma.user.update({
        where: { id },
        data,
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to update user', err);
    }
  }

  async softDelete(id: string): Promise<User> {
    try {
      return await prisma.user.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
    } catch (err: unknown) {
      throw new DatabaseError('Failed to delete user', err);
    }
  }
}

export const userRepository = new UserRepository();
