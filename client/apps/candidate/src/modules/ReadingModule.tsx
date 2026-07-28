import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, CheckCircle2, ArrowRight, Clock, Award } from 'lucide-react';
import { attemptApi, ReadingPassageData } from '../api/attemptApi';

interface ReadingModuleProps {
  questionIndex?: number;
  totalQuestions?: number;
  attemptId: string;
  onNext: () => void;
}

export const ReadingModule: React.FC<ReadingModuleProps> = ({ attemptId, onNext }) => {
  const [passage, setPassage] = useState<ReadingPassageData | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [scoreResult, setScoreResult] = useState<{ score: number; accuracy: number; totalQuestions: number; unansweredCount: number } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    attemptApi
      .getReadingPassage(attemptId)
      .then((res) => {
        if (isMounted && res.data) {
          setPassage(res.data.passage);
          if (res.data.savedAnswers) {
            setSelectedAnswers(res.data.savedAnswers);
          }
          if (res.data.isSubmitted && res.data.existingScore) {
            setIsSubmitted(true);
            setScoreResult({
              score: res.data.existingScore.score,
              accuracy: res.data.existingScore.accuracy,
              totalQuestions: res.data.existingScore.totalQuestions,
              unansweredCount: res.data.existingScore.unansweredCount,
            });
          }
        }
      })
      .catch((err) => {
        if (isMounted) setError(err?.message || 'Failed to load reading passage from server');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [attemptId]);

  const handleSelectOption = async (questionId: string, optionId: string) => {
    if (isSubmitted || !passage) return;

    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));

    try {
      await attemptApi.saveReadingAnswer(attemptId, passage.id, questionId, optionId);
    } catch {
      // transient save error ignored, state updated locally
    }
  };

  const handleSubmitPassage = async () => {
    if (!passage || isSubmitted) return;

    const completionTimeSeconds = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));

    try {
      const res = await attemptApi.submitReadingPassage(attemptId, passage.id, completionTimeSeconds);
      if (res.data) {
        setScoreResult({
          score: res.data.score,
          accuracy: res.data.accuracy,
          totalQuestions: res.data.totalQuestions,
          unansweredCount: res.data.unansweredCount,
        });
        setIsSubmitted(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit reading passage');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-xs font-semibold">Loading Reading Passage & Questions from Server...</p>
      </div>
    );
  }

  if (error || !passage) {
    return (
      <div className="bg-slate-900 border border-red-900/50 rounded-2xl p-6 text-center space-y-3">
        <p className="text-red-400 text-sm font-semibold">{error || 'Reading passage unavailable'}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-slate-800 text-slate-200 text-xs rounded-lg border border-slate-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Reading Comprehension Module
          </span>
          <h2 className="text-lg font-bold text-slate-100 mt-0.5">{passage.title}</h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
            {passage.category} ({passage.difficulty})
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 bg-cyan-950 text-cyan-300 rounded-full border border-cyan-800 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {passage.estimatedReadingTime}m read
          </span>
        </div>
      </div>

      {/* Two Column Layout: Passage vs Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Passage Text */}
        <div className="lg:col-span-6 bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 max-h-[450px] overflow-y-auto">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reading Passage</span>
          <p className="text-sm text-slate-200 leading-relaxed font-sans">{passage.body}</p>
        </div>

        {/* Right Column: Comprehension Questions */}
        <div className="lg:col-span-6 space-y-5 max-h-[450px] overflow-y-auto pr-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Comprehension Questions</span>

          {passage.questions.map((q, idx) => (
            <div key={q.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-100">
                  {idx + 1}. {q.prompt}
                </h4>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-slate-900 text-cyan-400 border border-slate-800 rounded shrink-0">
                  {q.questionType.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-2">
                {q.options.map((opt) => {
                  const isSelected = selectedAnswers[q.id] === opt.id;
                  let optionClass = 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700';

                  if (isSelected) {
                    optionClass = 'border-cyan-500 bg-cyan-950/60 text-cyan-200 font-semibold';
                  }

                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(q.id, opt.id)}
                      disabled={isSubmitted}
                      className={`w-full text-left p-3 rounded-lg border text-xs transition flex items-center justify-between ${optionClass}`}
                    >
                      <span>{opt.text}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submitted Result Summary Card */}
      {scoreResult && (
        <div className="bg-slate-950 border border-cyan-800/80 rounded-xl p-4 flex items-center justify-between shadow-2xl animate-fade-in">
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-cyan-400" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">Backend Reading Score Evaluated</h4>
              <p className="text-xs text-slate-400">
                Score: {scoreResult.score}% | Accuracy: {scoreResult.accuracy}% | Unanswered: {scoreResult.unansweredCount} of {scoreResult.totalQuestions}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full">
            Completed & Verified
          </span>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-end pt-4 border-t border-slate-800">
        {!isSubmitted ? (
          <button
            onClick={handleSubmitPassage}
            className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2 transition"
          >
            Submit Reading Passage Answers
          </button>
        ) : (
          <button
            onClick={onNext}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2 transition"
          >
            Continue to Next Module <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
