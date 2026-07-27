import { logger } from './logger';

export type AuditEventType =
  | 'EXAM_DISCOVERED'
  | 'ATTEMPT_CREATED'
  | 'SECTION_STARTED'
  | 'QUESTION_VIEWED'
  | 'RESPONSE_SAVED'
  | 'MEDIA_RECORDED'
  | 'SECTION_SUBMITTED'
  | 'ATTEMPT_COMPLETED'
  | 'TIMER_EXPIRED';

export interface AuditLogParams {
  userId: string;
  eventType: AuditEventType;
  attemptId?: string;
  sectionId?: string;
  questionId?: string;
  payload?: Record<string, unknown>;
}

export function logAuditEvent(params: AuditLogParams): void {
  const logEntry = {
    timestamp: new Date().toISOString(),
    userId: params.userId,
    eventType: params.eventType,
    ...(params.attemptId ? { attemptId: params.attemptId } : {}),
    ...(params.sectionId ? { sectionId: params.sectionId } : {}),
    ...(params.questionId ? { questionId: params.questionId } : {}),
    ...(params.payload ? { payload: params.payload } : {}),
  };

  logger.info(`[AUDIT_EVENT] [${params.eventType}]`, JSON.stringify(logEntry));
}
