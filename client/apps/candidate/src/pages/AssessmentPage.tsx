import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { attemptApi, AttemptState, AttemptSectionState, TimerSyncState } from '../api/attemptApi';
import { questionApi, SectionQuestionsResponse } from '../api/questionApi';
import { VideoModule } from '../modules/VideoModule';
import { SpokenModule } from '../modules/SpokenModule';
import { SJTModule } from '../modules/SJTModule';
import { NumericalModule } from '../modules/NumericalModule';
import { useToast } from '../contexts/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { ProctoringOverlay } from '../components/ProctoringOverlay';
import { ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';

export const AssessmentPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const examId = searchParams.get('examId');
  const attemptId = searchParams.get('attemptId');

  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState<number>(0);
  const [questionsData, setQuestionsData] = useState<SectionQuestionsResponse | null>(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);

  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [isTimerWarning, setIsTimerWarning] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Assessment in progress. Closing tab will submit active section.';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const loadAttempt = useCallback(async () => {
    if (!attemptId) return;
    try {
      const res = await attemptApi.getAttempt(attemptId);
      setAttempt(res.data);

      if (res.data.status === 'COMPLETED') {
        navigate(`/completion?attemptId=${attemptId}`);
        return;
      }

      const secIdx = res.data.attemptSections.findIndex((as) => as.sectionId === res.data.currentSectionId);
      if (secIdx !== -1) {
        setCurrentSectionIndex(secIdx);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load assessment state');
    }
  }, [attemptId, navigate]);

  const loadQuestions = useCallback(async (sectionId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await questionApi.getSectionQuestions(sectionId);
      setQuestionsData(res.data);
      setActiveQuestionIndex(0);
    } catch (err: any) {
      setError(err?.message || 'Failed to load section questions');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const syncTimer = useCallback(async (sectionId: string) => {
    if (!attemptId) return;
    try {
      const res = await attemptApi.getTimerSync(attemptId, sectionId);
      const sync: TimerSyncState = res.data;

      if (sync.isExpired) {
        showToast('Section timer expired; auto-submitting section.', 'warning');
        handleSectionSubmit(sectionId);
        return;
      }

      if (sync.remainingSeconds !== null) {
        setRemainingSeconds(sync.remainingSeconds);
        if (sync.remainingSeconds <= 60 && !isTimerWarning) {
          setIsTimerWarning(true);
          showToast('Warning: Less than 60 seconds remaining in this section.', 'warning');
        }
      }
    } catch {
      // Timer sync resilience
    }
  }, [attemptId, isTimerWarning, showToast]);

  useEffect(() => {
    loadAttempt();
  }, [loadAttempt]);

  const activeAttemptSection: AttemptSectionState | undefined = attempt?.attemptSections[currentSectionIndex];

  useEffect(() => {
    if (activeAttemptSection) {
      attemptApi.startSection(attempt!.id, activeAttemptSection.sectionId);
      loadQuestions(activeAttemptSection.sectionId);
      syncTimer(activeAttemptSection.sectionId);
    }
  }, [activeAttemptSection?.sectionId]);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          if (activeAttemptSection) {
            showToast('Section timer expired. Submitting section.', 'warning');
            handleSectionSubmit(activeAttemptSection.sectionId);
          }
          return 0;
        }
        if (prev - 1 === 60) {
          setIsTimerWarning(true);
          showToast('Warning: 60 seconds remaining in section!', 'warning');
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingSeconds, activeAttemptSection]);

  useEffect(() => {
    if (!activeAttemptSection) return;

    const resyncInterval = setInterval(() => {
      syncTimer(activeAttemptSection.sectionId);
    }, 30000);

    return () => clearInterval(resyncInterval);
  }, [activeAttemptSection, syncTimer]);

  const handleSectionSubmit = async (sectionId: string) => {
    if (!attemptId) return;
    try {
      await attemptApi.submitSection(attemptId, sectionId);
      showToast('Section submitted successfully', 'success');

      const updatedAttemptRes = await attemptApi.getAttempt(attemptId);
      setAttempt(updatedAttemptRes.data);

      if (updatedAttemptRes.data.status === 'COMPLETED') {
        navigate(`/completion?attemptId=${attemptId}`);
      } else {
        const nextIdx = updatedAttemptRes.data.attemptSections.findIndex((as) => as.status !== 'COMPLETED');
        if (nextIdx !== -1) {
          setCurrentSectionIndex(nextIdx);
        } else {
          navigate(`/review?attemptId=${attemptId}`);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit section');
      showToast(err?.message || 'Section submission failed', 'error');
    }
  };

  const formatTimer = (seconds: number | null) => {
    if (seconds === null) return 'Untimed';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (isLoading || !questionsData || !activeAttemptSection) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-300">Loading Assessment Environment...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questionsData.questions[activeQuestionIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      {/* SHL Proctoring Webcam & Event Overlay */}
      <ProctoringOverlay />

      {/* Assessment Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">{activeAttemptSection.section.title}</h2>
              <span className="text-xs font-semibold text-cyan-400">
                Module {currentSectionIndex + 1} of {attempt?.attemptSections.length} ({questionsData.type})
              </span>
            </div>
          </div>

          <div
            className={`px-4 py-1.5 rounded-xl border font-mono text-base font-bold flex items-center gap-2 transition ${
              isTimerWarning
                ? 'bg-red-950 text-red-400 border-red-800 animate-pulse'
                : 'bg-slate-950 text-slate-200 border-slate-800'
            }`}
          >
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/review?attemptId=${attemptId}`)}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-lg border border-slate-700"
            >
              Review Summary
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout with Question Sidebar */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 h-fit">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Question Navigator ({questionsData.questions.length} Items)
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {questionsData.questions.map((q, idx) => {
              const isActive = idx === activeQuestionIndex;
              return (
                <button
                  key={q.id || idx}
                  onClick={() => setActiveQuestionIndex(idx)}
                  className={`h-10 rounded-lg text-xs font-bold transition flex items-center justify-center ${
                    isActive
                      ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/50'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg"
            >
              Submit & Next Section
            </button>
          </div>
        </div>

        {/* Dynamic Module Viewport */}
        <div className="lg:col-span-3">
          {questionsData.type === 'VIDEO' && (
            <VideoModule
              question={currentQuestion}
              questionIndex={activeQuestionIndex}
              totalQuestions={questionsData.questions.length}
              attemptId={attemptId!}
              onNext={() => {
                if (activeQuestionIndex < questionsData.questions.length - 1) {
                  setActiveQuestionIndex((prev) => prev + 1);
                } else {
                  setShowSubmitModal(true);
                }
              }}
              onPrev={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
            />
          )}

          {questionsData.type === 'SPOKEN' && (
            <SpokenModule
              question={currentQuestion}
              questionIndex={activeQuestionIndex}
              totalQuestions={questionsData.questions.length}
              attemptId={attemptId!}
              onNext={() => {
                if (activeQuestionIndex < questionsData.questions.length - 1) {
                  setActiveQuestionIndex((prev) => prev + 1);
                } else {
                  setShowSubmitModal(true);
                }
              }}
              onPrev={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
            />
          )}

          {questionsData.type === 'SJT' && (
            <SJTModule
              question={currentQuestion}
              questionIndex={activeQuestionIndex}
              totalQuestions={questionsData.questions.length}
              attemptId={attemptId!}
              onNext={() => {
                if (activeQuestionIndex < questionsData.questions.length - 1) {
                  setActiveQuestionIndex((prev) => prev + 1);
                } else {
                  setShowSubmitModal(true);
                }
              }}
              onPrev={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
            />
          )}

          {questionsData.type === 'NUMERICAL' && (
            <NumericalModule
              question={currentQuestion}
              questionIndex={activeQuestionIndex}
              totalQuestions={questionsData.questions.length}
              attemptId={attemptId!}
              onNext={() => {
                if (activeQuestionIndex < questionsData.questions.length - 1) {
                  setActiveQuestionIndex((prev) => prev + 1);
                } else {
                  setShowSubmitModal(true);
                }
              }}
              onPrev={() => setActiveQuestionIndex((prev) => Math.max(0, prev - 1))}
            />
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showSubmitModal}
        title="Submit Active Section?"
        message="Are you sure you want to finalize and submit responses for this section? Once submitted, you cannot re-edit answers in this module."
        confirmText="Yes, Submit Section"
        cancelText="Return to Questions"
        onConfirm={() => {
          setShowSubmitModal(false);
          handleSectionSubmit(activeAttemptSection.sectionId);
        }}
        onCancel={() => setShowSubmitModal(false)}
      />
    </div>
  );
};
