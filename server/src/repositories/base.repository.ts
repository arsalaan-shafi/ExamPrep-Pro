import { prisma } from '../lib/prisma';
import { DatabaseError, NotFoundError } from '../utils/errors';

export abstract class BaseRepository<TModel, TCreateInput, TUpdateInput> {
  constructor(protected readonly modelName: string) {}

  protected get delegate(): any {
    return (prisma as any)[this.modelName];
  }

  async findById(id: string): Promise<TModel | null> {
    try {
      return await this.delegate.findUnique({ where: { id } });
    } catch (err: unknown) {
      throw new DatabaseError(`Error fetching ${this.modelName} by ID`, err);
    }
  }

  async findByIdOrThrow(id: string): Promise<TModel> {
    const item = await this.findById(id);
    if (!item) {
      throw new NotFoundError(`${this.modelName} not found`);
    }
    return item;
  }

  async findMany(params?: { skip?: number; take?: number; where?: any; orderBy?: any }): Promise<TModel[]> {
    try {
      return await this.delegate.findMany(params);
    } catch (err: unknown) {
      throw new DatabaseError(`Error fetching list for ${this.modelName}`, err);
    }
  }

  async create(data: TCreateInput): Promise<TModel> {
    try {
      return await this.delegate.create({ data });
    } catch (err: unknown) {
      throw new DatabaseError(`Error creating ${this.modelName}`, err);
    }
  }

  async update(id: string, data: TUpdateInput): Promise<TModel> {
    try {
      return await this.delegate.update({ where: { id }, data });
    } catch (err: unknown) {
      throw new DatabaseError(`Error updating ${this.modelName}`, err);
    }
  }

  async delete(id: string): Promise<TModel> {
    try {
      return await this.delegate.delete({ where: { id } });
    } catch (err: unknown) {
      throw new DatabaseError(`Error deleting ${this.modelName}`, err);
    }
  }

  async count(where?: any): Promise<number> {
    try {
      return await this.delegate.count({ where });
    } catch (err: unknown) {
      throw new DatabaseError(`Error counting ${this.modelName}`, err);
    }
  }
}
