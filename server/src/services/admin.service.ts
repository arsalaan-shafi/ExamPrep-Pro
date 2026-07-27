import { prisma } from '../lib/prisma';
import { userRepository } from '../repositories/user.repository';
import { examRepository } from '../repositories/exam.repository';
import { hashPassword } from '../utils/hashPassword';
import { NotFoundError, ValidationError } from '../utils/errors';
import { logAuditEvent } from '../utils/auditLogger';
import { UserRole, SectionType, NumQuestionType, SpokenTaskType } from '@prisma/client';

export class AdminService {
  // --- Exam CRUD ---
  async getExams() {
    return await prisma.exam.findMany({
      where: { deletedAt: null },
      include: { sections: { orderBy: { order: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createExam(adminUserId: string, data: { title: string; description?: string; isPublished?: boolean }) {
    const exam = await prisma.exam.create({
      data: {
        title: data.title,
        description: data.description || null,
        isPublished: data.isPublished || false,
      },
    });

    logAuditEvent({
      userId: adminUserId,
      eventType: 'EXAM_DISCOVERED', // reusable event type
      payload: { action: 'CREATE_EXAM', examId: exam.id },
    });

    return exam;
  }

  async updateExam(adminUserId: string, examId: string, data: { title?: string; description?: string; isPublished?: boolean }) {
    const existing = await examRepository.findById(examId);
    if (!existing) throw new NotFoundError('Exam not found');

    const updated = await prisma.exam.update({
      where: { id: examId },
      data,
    });

    return updated;
  }

  async deleteExam(adminUserId: string, examId: string) {
    const existing = await examRepository.findById(examId);
    if (!existing) throw new NotFoundError('Exam not found');

    return await prisma.exam.update({
      where: { id: examId },
      data: { deletedAt: new Date() },
    });
  }

  // --- Section CRUD ---
  async createSection(adminUserId: string, data: { examId: string; type: SectionType; title: string; order: number; timeLimitSeconds?: number }) {
    const exam = await examRepository.findById(data.examId);
    if (!exam) throw new NotFoundError('Target exam not found');

    return await prisma.section.create({
      data: {
        examId: data.examId,
        type: data.type,
        title: data.title,
        order: data.order,
        timeLimitSeconds: data.timeLimitSeconds || null,
      },
    });
  }

  async updateSection(adminUserId: string, sectionId: string, data: { title?: string; order?: number; timeLimitSeconds?: number }) {
    const section = await prisma.section.findUnique({ where: { id: sectionId } });
    if (!section) throw new NotFoundError('Section not found');

    return await prisma.section.update({
      where: { id: sectionId },
      data,
    });
  }

  async deleteSection(adminUserId: string, sectionId: string) {
    const section = await prisma.section.findUnique({ where: { id: sectionId } });
    if (!section) throw new NotFoundError('Section not found');

    return await prisma.section.delete({ where: { id: sectionId } });
  }

  // --- Question CRUD ---
  async createVideoQuestion(data: { sectionId: string; text: string; prepSeconds?: number; recordSeconds?: number; order: number }) {
    return await prisma.videoQuestion.create({
      data: {
        sectionId: data.sectionId,
        text: data.text,
        prepSeconds: data.prepSeconds || 30,
        recordSeconds: data.recordSeconds || 180,
        order: data.order,
      },
    });
  }

  async createSJTQuestion(data: { sectionId: string; scenario: string; order: number; options: { label: string; text: string; order: number }[] }) {
    if (!data.options || data.options.length < 2) {
      throw new ValidationError('SJT Question requires at least 2 options');
    }
    return await prisma.sJTQuestion.create({
      data: {
        sectionId: data.sectionId,
        scenario: data.scenario,
        order: data.order,
        options: {
          create: data.options.map((opt) => ({
            label: opt.label,
            text: opt.text,
            order: opt.order,
          })),
        },
      },
      include: { options: true },
    });
  }

  async createNumQuestion(data: { sectionId: string; type: NumQuestionType; text: string; tableData?: any; order: number; options: { text: string; isCorrect?: boolean; order: number }[] }) {
    return await prisma.numQuestion.create({
      data: {
        sectionId: data.sectionId,
        type: data.type,
        text: data.text,
        tableData: data.tableData || null,
        order: data.order,
        options: {
          create: data.options.map((opt) => ({
            text: opt.text,
            isCorrect: opt.isCorrect || false,
            order: opt.order,
          })),
        },
      },
      include: { options: true },
    });
  }

  async createSpokenQuestion(data: { sectionId: string; type: SpokenTaskType; prompt: string; audioPromptPath?: string; prepSeconds?: number; recordSeconds?: number; maxAudioPlays?: number; order: number }) {
    return await prisma.spokenQuestion.create({
      data: {
        sectionId: data.sectionId,
        type: data.type,
        prompt: data.prompt,
        audioPromptPath: data.audioPromptPath || null,
        prepSeconds: data.prepSeconds || 30,
        recordSeconds: data.recordSeconds || 60,
        maxAudioPlays: data.maxAudioPlays || 2,
        order: data.order,
      },
    });
  }

  // --- User Management ---
  async getUsers() {
    return await userRepository.findMany();
  }

  async createUser(data: { email: string; name: string; password: string; role?: UserRole }) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw new ValidationError('User with this email already exists');

    const passwordHash = await hashPassword(data.password);
    return await userRepository.create({
      email: data.email,
      name: data.name,
      passwordHash,
      role: data.role || UserRole.CANDIDATE,
    });
  }

  async deleteUser(userId: string) {
    return await userRepository.softDelete(userId);
  }

  // --- Attempt & Media Inspection ---
  async getAttempts() {
    return await prisma.attempt.findMany({
      include: {
        user: { select: { id: true, email: true, name: true } },
        exam: { select: { id: true, title: true } },
        attemptSections: { include: { section: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAttemptDetails(attemptId: string) {
    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        user: { select: { id: true, email: true, name: true } },
        exam: { include: { sections: { orderBy: { order: 'asc' } } } },
        attemptSections: { include: { section: true } },
        sjtResponses: { include: { question: true, bestOption: true, worstOption: true } },
        numResponses: { include: { question: true, selectedOption: true } },
        videoResponses: { include: { question: true } },
        spokenResponses: { include: { question: true } },
      },
    });

    if (!attempt) throw new NotFoundError('Attempt not found');
    return attempt;
  }
}

export const adminService = new AdminService();
