import crypto from 'crypto';
import fs from 'fs';
import { attemptRepository } from '../repositories/attempt.repository';
import { responseRepository } from '../repositories/response.repository';
import { prisma } from '../lib/prisma';
import { AuthorizationError, NotFoundError, ValidationError } from '../utils/errors';
import { logAuditEvent } from '../utils/auditLogger';

export class ResponseService {
  private async validateAttemptAndTimer(userId: string, attemptId: string, questionId: string) {
    const attempt = await attemptRepository.findByIdOrThrow(attemptId);
    if (attempt.userId !== userId) {
      throw new AuthorizationError('You do not have permission to submit responses for this attempt');
    }

    if (attempt.status === 'COMPLETED') {
      throw new ValidationError('Attempt is already completed. Responses cannot be modified');
    }

    // Find section associated with question
    const sjtQ = await prisma.sJTQuestion.findUnique({ where: { id: questionId }, select: { sectionId: true } });
    const numQ = await prisma.numQuestion.findUnique({ where: { id: questionId }, select: { sectionId: true } });
    const videoQ = await prisma.videoQuestion.findUnique({ where: { id: questionId }, select: { sectionId: true } });
    const spokenQ = await prisma.spokenQuestion.findUnique({ where: { id: questionId }, select: { sectionId: true } });

    const sectionId = sjtQ?.sectionId || numQ?.sectionId || videoQ?.sectionId || spokenQ?.sectionId;
    if (!sectionId) {
      throw new NotFoundError('Target question does not exist');
    }

    const attemptSection = await attemptRepository.findAttemptSection(attemptId, sectionId);
    if (!attemptSection) {
      throw new ValidationError('Question does not belong to any active section in this attempt');
    }

    if (attemptSection.status === 'COMPLETED') {
      throw new ValidationError('Section is already submitted and locked');
    }

    // Server Timer enforcement
    if (attemptSection.startedAt && attemptSection.section.timeLimitSeconds !== null) {
      const elapsed = Math.floor((Date.now() - new Date(attemptSection.startedAt).getTime()) / 1000);
      if (elapsed > attemptSection.section.timeLimitSeconds + 5) { // 5s grace for network latency
        throw new ValidationError('Section timer has expired. Answers can no longer be saved');
      }
    }

    return { attempt, sectionId };
  }

  async saveSJT(userId: string, data: { attemptId: string; questionId: string; bestOptionId: string; worstOptionId: string }) {
    const { attemptId, questionId, bestOptionId, worstOptionId } = data;
    const { sectionId } = await this.validateAttemptAndTimer(userId, attemptId, questionId);

    // Validate options belong to question
    const bestOpt = await prisma.sJTOption.findFirst({ where: { id: bestOptionId, questionId } });
    const worstOpt = await prisma.sJTOption.findFirst({ where: { id: worstOptionId, questionId } });

    if (!bestOpt || !worstOpt) {
      throw new ValidationError('Selected SJT options do not belong to the target question');
    }

    if (bestOptionId === worstOptionId) {
      throw new ValidationError('Best and Worst options cannot be identical');
    }

    const response = await responseRepository.saveSJT({
      attempt: { connect: { id: attemptId } },
      question: { connect: { id: questionId } },
      bestOption: { connect: { id: bestOptionId } },
      worstOption: { connect: { id: worstOptionId } },
    });

    logAuditEvent({
      userId,
      eventType: 'RESPONSE_SAVED',
      attemptId,
      sectionId,
      questionId,
      payload: { responseType: 'SJT' },
    });

    return response;
  }

  async saveNumerical(userId: string, data: { attemptId: string; questionId: string; selectedOptionId: string }) {
    const { attemptId, questionId, selectedOptionId } = data;
    const { sectionId } = await this.validateAttemptAndTimer(userId, attemptId, questionId);

    const opt = await prisma.numOption.findFirst({ where: { id: selectedOptionId, questionId } });
    if (!opt) {
      throw new ValidationError('Selected numerical option does not belong to the target question');
    }

    const response = await responseRepository.saveNumerical({
      attempt: { connect: { id: attemptId } },
      question: { connect: { id: questionId } },
      selectedOption: { connect: { id: selectedOptionId } },
    });

    logAuditEvent({
      userId,
      eventType: 'RESPONSE_SAVED',
      attemptId,
      sectionId,
      questionId,
      payload: { responseType: 'NUMERICAL' },
    });

    return response;
  }

  async saveVideoResponse(userId: string, attemptId: string, questionId: string, file: Express.Multer.File) {
    const { sectionId } = await this.validateAttemptAndTimer(userId, attemptId, questionId);

    // Generate SHA-256 checksum for integrity check
    const fileBuffer = fs.readFileSync(file.path);
    const checksum = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    const videoResponse = await prisma.videoResponse.upsert({
      where: { attemptId_questionId: { attemptId, questionId } },
      update: {
        filePath: file.filename,
        mimeType: file.mimetype,
        uploadedAt: new Date(),
      },
      create: {
        attemptId,
        questionId,
        filePath: file.filename,
        mimeType: file.mimetype,
      },
    });

    logAuditEvent({
      userId,
      eventType: 'MEDIA_RECORDED',
      attemptId,
      sectionId,
      questionId,
      payload: { mediaType: 'VIDEO', sizeBytes: file.size, checksum, filename: file.filename },
    });

    return videoResponse;
  }

  async saveSpokenResponse(userId: string, attemptId: string, questionId: string, file: Express.Multer.File) {
    const { sectionId } = await this.validateAttemptAndTimer(userId, attemptId, questionId);

    const fileBuffer = fs.readFileSync(file.path);
    const checksum = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    const spokenResponse = await prisma.spokenResponse.upsert({
      where: { attemptId_questionId: { attemptId, questionId } },
      update: {
        filePath: file.filename,
        mimeType: file.mimetype,
        uploadedAt: new Date(),
      },
      create: {
        attemptId,
        questionId,
        filePath: file.filename,
        mimeType: file.mimetype,
      },
    });

    logAuditEvent({
      userId,
      eventType: 'MEDIA_RECORDED',
      attemptId,
      sectionId,
      questionId,
      payload: { mediaType: 'AUDIO', sizeBytes: file.size, checksum, filename: file.filename },
    });

    return spokenResponse;
  }
}

export const responseService = new ResponseService();
