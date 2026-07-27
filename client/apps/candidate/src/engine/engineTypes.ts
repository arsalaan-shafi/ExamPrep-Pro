import { EngineState, UploadQueueItem } from '@shared/types/engine.types';

export * from '@shared/types/engine.types';

export type EngineAction =
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; payload: { questions: any[]; savedResponses: any; startedAt: string | null; timeLimitSeconds: number | null } }
  | { type: 'CONSENT_GIVEN' }
  | { type: 'MODULE_BEGUN'; payload: { startedAt: string } }
  | { type: 'DEVICE_READY' }
  | { type: 'PREP_START' }
  | { type: 'RECORDING_START' }
  | { type: 'RECORDING_STOP' }
  | { type: 'UPLOAD_START' }
  | { type: 'UPLOAD_COMPLETE' }
  | { type: 'NAVIGATE'; payload: { index: number } }
  | { type: 'AUTOSAVE_START' }
  | { type: 'AUTOSAVE_SUCCESS'; payload: { questionId: string; response: any } }
  | { type: 'AUTOSAVE_FAILED'; payload: { error: string } }
  | { type: 'ENQUEUE_UPLOAD'; payload: UploadQueueItem }
  | { type: 'UPDATE_UPLOAD_STATUS'; payload: { id: string; status: UploadQueueItem['status']; error?: string } }
  | { type: 'REMOVE_UPLOAD'; payload: { id: string } }
  | { type: 'TIMER_TICK'; payload: { remaining: number } }
  | { type: 'TIMER_EXPIRED' }
  | { type: 'REVIEW_OPENED' }
  | { type: 'SUBMIT_BEGUN' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_FAILED'; payload: { error: string } }
  | { type: 'RECOVER_SESSION'; payload: Partial<EngineState> }
  | { type: 'ERROR'; payload: { message: string } };
