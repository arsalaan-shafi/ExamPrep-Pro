import { z } from 'zod';

/**
 * Allowed MIME types for video uploads.
 */
export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/webm',
  'video/mp4',
  'video/ogg',
  'video/quicktime',
] as const;

/**
 * Allowed MIME types for audio uploads.
 */
export const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/webm',
  'audio/ogg',
  'audio/mpeg',
  'audio/wav',
  'audio/mp4',
] as const;

/**
 * Subfolder names for media organization in cloud storage.
 */
export const ALLOWED_SUBFOLDERS = ['video', 'audio', 'snapshots'] as const;

/**
 * Video upload metadata validation.
 * Applied to the multipart form fields accompanying video files.
 */
export const videoUploadMetadataSchema = z.object({
  attemptId: z.string().uuid('attemptId must be a valid UUID'),
  questionId: z.string().uuid('questionId must be a valid UUID'),
});

/**
 * Audio upload metadata validation.
 */
export const audioUploadMetadataSchema = z.object({
  attemptId: z.string().uuid('attemptId must be a valid UUID'),
  questionId: z.string().uuid('questionId must be a valid UUID'),
});

/**
 * Validates that an uploaded file's MIME type is in the allowed list.
 * Used in multer fileFilter callbacks.
 */
export function isAllowedVideoMimeType(mimeType: string): boolean {
  return (ALLOWED_VIDEO_MIME_TYPES as readonly string[]).includes(mimeType);
}

export function isAllowedAudioMimeType(mimeType: string): boolean {
  return (ALLOWED_AUDIO_MIME_TYPES as readonly string[]).includes(mimeType);
}

export type VideoUploadMetadata = z.infer<typeof videoUploadMetadataSchema>;
export type AudioUploadMetadata = z.infer<typeof audioUploadMetadataSchema>;
