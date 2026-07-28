import { Request, Response } from 'express';
import { adminService } from '../services/admin.service';
import { successResponse } from '../utils/response';

function getUserId(req: Request): string {
  return (req.user as any)?.userId || (req.user as any)?.id;
}

export class AdminController {
  // Exams
  async getExams(_req: Request, res: Response): Promise<Response> {
    const exams = await adminService.getExams();
    return successResponse(res, exams);
  }

  async createExam(req: Request, res: Response): Promise<Response> {
    const exam = await adminService.createExam(getUserId(req), req.body);
    return successResponse(res, exam, 201);
  }

  async updateExam(req: Request, res: Response): Promise<Response> {
    const exam = await adminService.updateExam(getUserId(req), req.params.id, req.body);
    return successResponse(res, exam);
  }

  async deleteExam(req: Request, res: Response): Promise<Response> {
    const result = await adminService.deleteExam(getUserId(req), req.params.id);
    return successResponse(res, result);
  }

  // Sections
  async createSection(req: Request, res: Response): Promise<Response> {
    const section = await adminService.createSection(getUserId(req), req.body);
    return successResponse(res, section, 201);
  }

  async updateSection(req: Request, res: Response): Promise<Response> {
    const section = await adminService.updateSection(getUserId(req), req.params.id, req.body);
    return successResponse(res, section);
  }

  async deleteSection(req: Request, res: Response): Promise<Response> {
    const result = await adminService.deleteSection(getUserId(req), req.params.id);
    return successResponse(res, result);
  }

  // Reading Passages
  async getPassages(_req: Request, res: Response): Promise<Response> {
    const passages = await adminService.getPassages();
    return successResponse(res, passages);
  }

  async createPassage(req: Request, res: Response): Promise<Response> {
    const passage = await adminService.createPassage(req.body);
    return successResponse(res, passage, 201);
  }

  async updatePassage(req: Request, res: Response): Promise<Response> {
    const passage = await adminService.updatePassage(req.params.id, req.body);
    return successResponse(res, passage);
  }

  async deletePassage(req: Request, res: Response): Promise<Response> {
    const result = await adminService.deletePassage(req.params.id);
    return successResponse(res, result);
  }

  // Typing Prompts
  async getTypingPrompts(_req: Request, res: Response): Promise<Response> {
    const prompts = await adminService.getTypingPrompts();
    return successResponse(res, prompts);
  }

  async createTypingPrompt(req: Request, res: Response): Promise<Response> {
    const prompt = await adminService.createTypingPrompt(req.body);
    return successResponse(res, prompt, 201);
  }

  async updateTypingPrompt(req: Request, res: Response): Promise<Response> {
    const prompt = await adminService.updateTypingPrompt(req.params.id, req.body);
    return successResponse(res, prompt);
  }

  async deleteTypingPrompt(req: Request, res: Response): Promise<Response> {
    const result = await adminService.deleteTypingPrompt(req.params.id);
    return successResponse(res, result);
  }

  // Questions
  async createVideoQuestion(req: Request, res: Response): Promise<Response> {
    const question = await adminService.createVideoQuestion(req.body);
    return successResponse(res, question, 201);
  }

  async createSJTQuestion(req: Request, res: Response): Promise<Response> {
    const question = await adminService.createSJTQuestion(req.body);
    return successResponse(res, question, 201);
  }

  async createNumQuestion(req: Request, res: Response): Promise<Response> {
    const question = await adminService.createNumQuestion(req.body);
    return successResponse(res, question, 201);
  }

  async createSpokenQuestion(req: Request, res: Response): Promise<Response> {
    const question = await adminService.createSpokenQuestion(req.body);
    return successResponse(res, question, 201);
  }

  // Users
  async getUsers(_req: Request, res: Response): Promise<Response> {
    const users = await adminService.getUsers();
    return successResponse(res, users);
  }

  async createUser(req: Request, res: Response): Promise<Response> {
    const user = await adminService.createUser(req.body);
    return successResponse(res, user, 201);
  }

  async deleteUser(req: Request, res: Response): Promise<Response> {
    const result = await adminService.deleteUser(req.params.id);
    return successResponse(res, result);
  }

  // Attempts
  async getAttempts(_req: Request, res: Response): Promise<Response> {
    const attempts = await adminService.getAttempts();
    return successResponse(res, attempts);
  }

  async getAttemptDetails(req: Request, res: Response): Promise<Response> {
    const attempt = await adminService.getAttemptDetails(req.params.id);
    return successResponse(res, attempt);
  }
}

export const adminController = new AdminController();
