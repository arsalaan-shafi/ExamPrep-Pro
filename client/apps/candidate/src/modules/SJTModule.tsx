import React, { useState, useEffect } from 'react';
import { SJTQuestionItem } from '../api/questionApi';
import { responseApi } from '../api/responseApi';
import { CheckCircle2, AlertCircle, ThumbsUp, ThumbsDown } from 'lucide-react';

interface SJTModuleProps {
  question: SJTQuestionItem;
  questionIndex: number;
  totalQuestions: number;
  attemptId: string;
  savedResponse?: { bestOptionId?: string; worstOptionId?: string };
  onNext: () => void;
  onPrev: () => void;
}

export const SJTModule: React.FC<SJTModuleProps> = ({
  question,
  questionIndex,
  totalQuestions,
  attemptId,
  savedResponse,
  onNext,
  onPrev,
}) => {
  const [bestOptionId, setBestOptionId] = useState<string | null>(savedResponse?.bestOptionId || null);
  const [worstOptionId, setWorstOptionId] = useState<string | null>(savedResponse?.worstOptionId || null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setBestOptionId(savedResponse?.bestOptionId || null);
    setWorstOptionId(savedResponse?.worstOptionId || null);
    setSaveSuccess(false);
    setError(null);
  }, [question, savedResponse]);

  const handleSelectBest = (optionId: string) => {
    if (worstOptionId === optionId) {
      setWorstOptionId(null);
    }
    setBestOptionId(optionId);
    setSaveSuccess(false);
  };

  const handleSelectWorst = (optionId: string) => {
    if (bestOptionId === optionId) {
      setBestOptionId(null);
    }
    setWorstOptionId(optionId);
    setSaveSuccess(false);
  };

  const handleSaveResponse = async () => {
    if (!bestOptionId || !worstOptionId) {
      setError('Please select both Most Effective and Least Effective actions.');
      return;
    }

    if (bestOptionId === worstOptionId) {
      setError('Most Effective and Least Effective options cannot be identical.');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await responseApi.saveSJT({
        attemptId,
        questionId: question.id,
        bestOptionId,
        worstOptionId,
      });
      setSaveSuccess(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to save response');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Question Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-white space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            Situational Judgement • Scenario {questionIndex + 1} of {totalQuestions}
          </span>
          {saveSuccess && (
            <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 px-3 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>
        <p className="text-base text-slate-200 leading-relaxed font-sans">{question.scenario}</p>
      </div>

      {error && (
        <div className="bg-red-950/60 border border-red-800/60 rounded-xl p-4 text-red-300 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Options List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <span>Action Option</span>
          <span>Select Impact</span>
        </div>

        {question.options.map((opt) => {
          const isBest = bestOptionId === opt.id;
          const isWorst = worstOptionId === opt.id;

          return (
            <div
              key={opt.id}
              className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                isBest
                  ? 'bg-emerald-950/30 border-emerald-700/60'
                  : isWorst
                  ? 'bg-red-950/30 border-red-700/60'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                  {opt.label}
                </span>
                <p className="text-sm text-slate-200 pt-0.5 leading-normal">{opt.text}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleSelectBest(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    isBest
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-emerald-400'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" /> Most
                </button>

                <button
                  onClick={() => handleSelectWorst(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    isWorst
                      ? 'bg-red-600 text-white shadow-lg shadow-red-900/40'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-red-400'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" /> Least
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Control Footer */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4">
        <button
          onClick={onPrev}
          disabled={questionIndex === 0}
          className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white disabled:opacity-40"
        >
          Previous
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveResponse}
            disabled={isSaving}
            className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm rounded-lg shadow-lg disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Response'}
          </button>
        </div>

        <button
          onClick={onNext}
          disabled={questionIndex === totalQuestions - 1}
          className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};
