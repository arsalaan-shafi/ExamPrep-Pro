import { v4 as uuidv4, validate as validateUuid } from 'uuid';

export const uuidUtils = {
  generate: (): string => uuidv4(),
  isValid: (id: string): boolean => validateUuid(id),
};

export const dateUtils = {
  nowISO: (): string => new Date().toISOString(),
  addMinutes: (date: Date, minutes: number): Date => new Date(date.getTime() + minutes * 60000),
  isExpired: (expiryDate: Date): boolean => new Date() > expiryDate,
};

export const paginationUtils = {
  getPaginationParams: (query: { page?: string; limit?: string }) => {
    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
    const skip = (page - 1) * limit;
    return { page, limit, skip };
  },
};
