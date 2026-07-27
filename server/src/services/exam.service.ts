import { examRepository } from '../repositories/exam.repository';
import { attemptRepository } from '../repositories/attempt.repository';
import { NotFoundError } from '../utils/errors';

export class ExamService {
  async getCandidateExams(userId: string) {
    const exams = await examRepository.findPublished();

    const examsWithAttemptStatus = await Promise.all(
      exams.map(async (exam) => {
        const attempt = await attemptRepository.findByUserAndExam(userId, exam.id);
        return {
          id: exam.id,
          title: exam.title,
          description: exam.description,
          sectionCount: exam.sections.length,
          attemptStatus: attempt ? attempt.status : 'NOT_STARTED',
          attemptId: attempt ? attempt.id : null,
          createdAt: exam.createdAt,
        };
      })
    );

    return examsWithAttemptStatus;
  }

  async getCandidateExamById(userId: string, examId: string) {
    const exam = await examRepository.findPublishedById(examId);
    if (!exam) throw new NotFoundError('Published exam not found');

    const attempt = await attemptRepository.findByUserAndExam(userId, exam.id);

    return {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      sections: exam.sections.map((sec) => ({
        id: sec.id,
        type: sec.type,
        title: sec.title,
        order: sec.order,
        timeLimitSeconds: sec.timeLimitSeconds,
      })),
      userAttempt: attempt
        ? {
            id: attempt.id,
            status: attempt.status,
            currentSectionId: attempt.currentSectionId,
          }
        : null,
    };
  }
}

export const examService = new ExamService();
