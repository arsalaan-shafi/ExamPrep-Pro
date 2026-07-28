import { z } from 'zod';

/**
 * Allowed proctoring event types.
 * Centralised here so validators and services share the same enum.
 */
export const PROCTORING_EVENT_TYPES = [
  'FACE_NOT_DETECTED',
  'MULTIPLE_FACES',
  'FACE_LEFT_FRAME',
  'PHONE_DETECTED',
  'CAMERA_LOSS',
  'WINDOW_BLUR',
  'TAB_SWITCH',
  'INACTIVITY',
  'AUDIO_SPIKE',
  'SCREEN_SHARE_DETECTED',
  'LOW_LIGHT',
  'FOCUS_LOST',
  'FOCUS_GAINED',
  'EXAM_START',
  'EXAM_COMPLETE',
] as const;

export type ProctoringEventType = (typeof PROCTORING_EVENT_TYPES)[number];

/**
 * Single proctoring event schema.
 */
export const proctoringEventSchema = z.object({
  eventType: z.enum(PROCTORING_EVENT_TYPES, {
    errorMap: () => ({
      message: `eventType must be one of: ${PROCTORING_EVENT_TYPES.join(', ')}`,
    }),
  }),
  details: z
    .string()
    .max(500, 'details must not exceed 500 characters')
    .optional(),
  metadata: z
    .record(z.unknown())
    .refine((obj) => Object.keys(obj).length <= 20, {
      message: 'metadata must not contain more than 20 keys',
    })
    .optional(),
});

/**
 * Batch proctoring events schema (up to 50 events per batch).
 * Enables 10-second client-side batching to reduce HTTP overhead.
 */
export const batchProctoringEventsSchema = z.object({
  events: z
    .array(proctoringEventSchema)
    .min(1, 'At least 1 event is required')
    .max(50, 'Maximum 50 events per batch'),
});

export type ProctoringEventInput = z.infer<typeof proctoringEventSchema>;
export type BatchProctoringEventsInput = z.infer<typeof batchProctoringEventsSchema>;
