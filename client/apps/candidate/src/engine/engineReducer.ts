import { EngineState } from '@shared/types/engine.types';
import { EngineAction } from './engineTypes';

export const initialEngineState: EngineState = {
  phase: 'LOADING',
  error: null,
  examId: '',
  sectionId: '',
  attemptId: '',
  sectionType: 'VIDEO',
  questions: [],
  savedResponses: {},
  currentQuestionIndex: 0,
  navigator: [],
  timer: {
    totalSeconds: 0,
    remainingSeconds: 0,
    startedAt: null,
    isRunning: false,
    isExpired: false,
  },
  uploadQueue: [],
  isAutosaving: false,
  autosaveError: null,
  isRecoveredSession: false,
};

export function engineReducer(state: EngineState, action: EngineAction): EngineState {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, phase: 'LOADING', error: null };
    case 'LOAD_SUCCESS':
      return {
        ...state,
        phase: 'CONSENT',
        questions: action.payload.questions,
        savedResponses: action.payload.savedResponses,
        timer: {
          ...state.timer,
          startedAt: action.payload.startedAt,
          totalSeconds: action.payload.timeLimitSeconds || 0,
        },
      };
    case 'CONSENT_GIVEN':
      return { ...state, phase: 'INSTRUCTIONS' };
    case 'MODULE_BEGUN':
      return {
        ...state,
        phase: state.sectionType === 'VIDEO' ? 'DEVICE_CHECK' : 'PREPARING',
        timer: { ...state.timer, startedAt: action.payload.startedAt, isRunning: true },
      };
    case 'DEVICE_READY':
      return { ...state, phase: 'PREPARING' };
    case 'PREP_START':
      return { ...state, phase: 'PREPARING' };
    case 'RECORDING_START':
      return { ...state, phase: 'RECORDING' };
    case 'RECORDING_STOP':
      return { ...state, phase: 'UPLOADING' };
    case 'UPLOAD_START':
      return { ...state, phase: 'UPLOADING' };
    case 'UPLOAD_COMPLETE':
      return { ...state, phase: 'PREPARING' };
    case 'NAVIGATE':
      return { ...state, currentQuestionIndex: action.payload.index };
    case 'AUTOSAVE_START':
      return { ...state, isAutosaving: true, autosaveError: null };
    case 'AUTOSAVE_SUCCESS':
      return {
        ...state,
        isAutosaving: false,
        savedResponses: { ...state.savedResponses, [action.payload.questionId]: action.payload.response },
      };
    case 'AUTOSAVE_FAILED':
      return { ...state, isAutosaving: false, autosaveError: action.payload.error };
    case 'ENQUEUE_UPLOAD':
      return { ...state, uploadQueue: [...state.uploadQueue, action.payload] };
    case 'UPDATE_UPLOAD_STATUS':
      return {
        ...state,
        uploadQueue: state.uploadQueue.map((item) =>
          item.id === action.payload.id ? { ...item, status: action.payload.status, error: action.payload.error } : item
        ),
      };
    case 'REMOVE_UPLOAD':
      return { ...state, uploadQueue: state.uploadQueue.filter((item) => item.id !== action.payload.id) };
    case 'TIMER_TICK':
      return { ...state, timer: { ...state.timer, remainingSeconds: action.payload.remaining } };
    case 'TIMER_EXPIRED':
      return { ...state, phase: 'REVIEW', timer: { ...state.timer, isExpired: true, isRunning: false } };
    case 'REVIEW_OPENED':
      return { ...state, phase: 'REVIEW' };
    case 'SUBMIT_BEGUN':
      return { ...state, phase: 'SUBMITTING' };
    case 'SUBMIT_SUCCESS':
      return { ...state, phase: 'COMPLETE' };
    case 'SUBMIT_FAILED':
      return { ...state, phase: 'ERROR', error: action.payload.error };
    case 'RECOVER_SESSION':
      return { ...state, ...action.payload, isRecoveredSession: true };
    case 'ERROR':
      return { ...state, phase: 'ERROR', error: action.payload.message };
    default:
      return state;
  }
}
