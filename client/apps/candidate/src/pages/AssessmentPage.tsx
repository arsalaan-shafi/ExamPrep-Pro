import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { attemptApi, AttemptState, AttemptSectionState } from '../api/attemptApi';
import { questionApi, SectionQuestionsResponse } from '../api/questionApi';
import { VideoModule } from '../modules/VideoModule';
import { SpokenModule } from '../modules/SpokenModule';
import { SJTModule } from '../modules/SJTModule';
import { NumericalModule } from '../modules/NumericalModule';
import { ReadingModule } from '../modules/ReadingModule';
import { TypingModule } from '../modules/TypingModule';
import { useToast } from '../contexts/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { ProctoringOverlay } from '../components/ProctoringOverlay';
import { ShieldCheck, Clock } from 'lucide-react';

export const AssessmentPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const attemptId = searchParams.get('attemptId');

  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState<number>(0);
  const [questionsData, setQuestionsData] = useState<SectionQuestionsResponse | null>(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);

  // Server-Authoritative Global Assessment Timer State
  const [globalRemainingSeconds, setGlobalRemainingSeconds] = useState<number>(1800);
  const [isTimerInitialized, setIsTimerInitialized] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);

  const autoSubmitTriggeredRef = useRef<boolean>(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Assessment in progress. Closing tab will submit active section.';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Server-Authoritative Global Assessment Timer Sync
  const syncGlobalTimer = useCallback(async () => {
    if (!attemptId || autoSubmitTriggeredRef.current) return;
    try {
      const res = await attemptApi.getGlobalTimerSync(attemptId);
      if (res.data) {
        setGlobalRemainingSeconds(res.data.remainingSeconds);
        setIsTimerInitialized(true);

        if (res.data.isExpired || res.data.remainingSeconds <= 0) {
          if (!autoSubmitTriggeredRef.current) {
            autoSubmitTriggeredRef.current = true;
            showToast('Assessment time expired! Auto-submitting responses.', 'error');
            await attemptApi.autoSubmitAttempt(attemptId);
            navigate(`/completion?attemptId=${attemptId}`);
          }
        }
      }
    } catch {
      // Fallback: continue ticker if transient network error
    }
  }, [attemptId, navigate, showToast]);

  // Initial sync & periodic sync every 5 seconds
  useEffect(() => {
    syncGlobalTimer();
    const syncInterval = setInterval(syncGlobalTimer, 5000);
    return () => clearInterval(syncInterval);
  }, [syncGlobalTimer]);

  // Local 1-second ticker synchronized with server state
  useEffect(() => {
    if (!isTimerInitialized || globalRemainingSeconds <= 0) return;

    const ticker = setInterval(() => {
      setGlobalRemainingSeconds((prev) => {
        const next = prev - 1;

        if (next === 600) showToast('10 minutes remaining in total assessment!', 'warning');
        if (next === 300) showToast('5 minutes remaining in total assessment!', 'warning');
        if (next === 60) showToast('Warning: 1 minute remaining in total assessment!', 'warning');
        if (next === 30) showToast('Critical: 30 seconds remaining!', 'warning');

        if (next <= 0 && !autoSubmitTriggeredRef.current && attemptId) {
          autoSubmitTriggeredRef.current = true;
          showToast('Global assessment time expired! Submitting assessment.', 'error');
          attemptApi.autoSubmitAttempt(attemptId).then(() => {
            navigate(`/completion?attemptId=${attemptId}`);
          });
        }

        return Math.max(0, next);
      });
    }, 1000);

    return () => clearInterval(ticker);
  }, [isTimerInitialized, globalRemainingSeconds, attemptId, navigate, showToast]);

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

  useEffect(() => {
    loadAttempt();
  }, [loadAttempt]);

  const activeAttemptSection: AttemptSectionState | undefined = attempt?.attemptSections[currentSectionIndex];

  useEffect(() => {
    if (activeAttemptSection) {
      attemptApi.startSection(attempt!.id, activeAttemptSection.sectionId);
      loadQuestions(activeAttemptSection.sectionId);
    }
  }, [activeAttemptSection?.sectionId]);

  const handleSectionSubmit = async (sectionId: string) => {
    if (!attemptId) return;
    try {
      await attemptApi.submitSection(attemptId, sectionId);
      showToast('Section submitted successfully', 'success');

      if (currentSectionIndex < (attempt?.attemptSections.length || 0) - 1) {
        const nextIdx = currentSectionIndex + 1;
        setCurrentSectionIndex(nextIdx);
        const nextSection = attempt?.attemptSections[nextIdx];
        if (nextSection) {
          attemptApi.startSection(attemptId, nextSection.sectionId);
          loadQuestions(nextSection.sectionId);
        }
      } else {
        await attemptApi.submitAttempt(attemptId);
        showToast('Complete assessment submitted successfully', 'success');
        navigate(`/completion?attemptId=${attemptId}`);
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to submit section', 'error');
    }
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (isLoading || !attempt || !activeAttemptSection || !questionsData) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-xs font-semibold">Initializing Assessment Engine & Server State...</p>
      </div>
    );
  }

  const currentQuestion = questionsData.questions[activeQuestionIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden font-sans">
      <ProctoringOverlay activeSectionTitle={activeAttemptSection.section.title} />

      {/* Global Assessment Header */}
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

          <div className="px-4 py-1.5 rounded-xl border font-mono text-base font-bold flex items-center gap-2 bg-slate-950 text-slate-200 border-slate-800">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>{formatTimer(globalRemainingSeconds)} Global</span>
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
          {questionsData.type === 'READING' && (
            <ReadingModule
              attemptId={attemptId!}
              onNext={() => setShowSubmitModal(true)}
            />
          )}

          {questionsData.type === 'TYPING' && (
            <TypingModule
              attemptId={attemptId!}
              onNext={() => setShowSubmitModal(true)}
            />
          )}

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
