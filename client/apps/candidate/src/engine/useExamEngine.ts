import { useReducer } from 'react';
import { engineReducer, initialEngineState } from './engineReducer';
import { attemptsService } from '@shared/services/attempts.service';
import { responsesService } from '@shared/services/responses.service';

export function useExamEngine() {
  const [state, dispatch] = useReducer(engineReducer, initialEngineState);

  const onConsent = async () => {
    dispatch({ type: 'CONSENT_GIVEN' });
  };

  const onBegin = async () => {
    try {
      const result = await attemptsService.startSection(state.attemptId, state.sectionId);
      const startedAt = (result as any)?.startedAt || new Date().toISOString();
      dispatch({ type: 'MODULE_BEGUN', payload: { startedAt } });
    } catch (err: any) {
      dispatch({ type: 'MODULE_BEGUN', payload: { startedAt: new Date().toISOString() } });
    }
  };

  const onDeviceReady = () => {
    dispatch({ type: 'DEVICE_READY' });
  };

  const onResponseSave = async (questionId: string, responseData: unknown) => {
    dispatch({ type: 'AUTOSAVE_START' });
    try {
      const saved = await responsesService.saveResponse(state.sectionType.toLowerCase(), {
        attemptId: state.attemptId,
        questionId,
        data: responseData,
      });
      dispatch({ type: 'AUTOSAVE_SUCCESS', payload: { questionId, response: saved } });
    } catch (err: any) {
      dispatch({ type: 'AUTOSAVE_FAILED', payload: { error: err.message } });
    }
  };

  const onSubmit = async () => {
    dispatch({ type: 'SUBMIT_BEGUN' });
    try {
      await attemptsService.submitSection(state.attemptId, state.sectionId);
      dispatch({ type: 'SUBMIT_SUCCESS' });
    } catch (err: any) {
      dispatch({ type: 'SUBMIT_FAILED', payload: { error: err.message } });
    }
  };

  const onNavigate = (index: number) => dispatch({ type: 'NAVIGATE', payload: { index } });
  const onNext = () => dispatch({ type: 'NAVIGATE', payload: { index: state.currentQuestionIndex + 1 } });
  const onPrevious = () => dispatch({ type: 'NAVIGATE', payload: { index: Math.max(0, state.currentQuestionIndex - 1) } });
  const onModuleComplete = () => dispatch({ type: 'REVIEW_OPENED' });

  return {
    state,
    dispatch,
    onConsent,
    onBegin,
    onDeviceReady,
    onResponseSave,
    onSubmit,
    onNavigate,
    onNext,
    onPrevious,
    onModuleComplete,
  };
}
