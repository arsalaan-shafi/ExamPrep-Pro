import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { attemptApi, AttemptState } from '../api/attemptApi';
import { Layout } from '../components/Layout';
import { ShieldCheck, CheckCircle2, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

export const ReviewPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const attemptId = searchParams.get('attemptId');

  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    const fetchAttempt = async () => {
      setIsLoading(true);
      try {
        const res = await attemptApi.getAttempt(attemptId);
        setAttempt(res.data);
      } catch (err: any) {
        setError(err?.message || 'Failed to load attempt summary');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttempt();
  }, [attemptId]);

  const handleFinalSubmit = async () => {
    if (!attemptId || !attempt) return;
    setIsSubmitting(true);
    setError(null);

    try {
      // Mark any remaining incomplete attempt sections as completed
      for (const as of attempt.attemptSections) {
        if (as.status !== 'COMPLETED') {
          await attemptApi.submitSection(attemptId, as.sectionId);
        }
      }
      navigate(`/completion?attemptId=${attemptId}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit final assessment');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !attempt) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto space-y-4 animate-pulse">
          <div className="h-8 bg-slate-900 rounded-lg w-1/3" />
          <div className="h-64 bg-slate-900 rounded-2xl" />
        </div>
      </Layout>
    );
  }

  const completedSections = attempt.attemptSections.filter((as) => as.status === 'COMPLETED').length;
  const totalSections = attempt.attemptSections.length;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Final Step</span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">Review Assessment Summary</h1>
          <p className="text-slate-400 text-sm">Verify your section completion before submitting your attempt.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase">Overall Progress</span>
              <h3 className="text-xl font-bold text-slate-100">
                {completedSections} of {totalSections} Modules Finished
              </h3>
            </div>
            <div className="w-12 h-12 bg-cyan-950 text-cyan-400 rounded-full flex items-center justify-center font-bold border border-cyan-800">
              {Math.round((completedSections / totalSections) * 100)}%
            </div>
          </div>

          {/* Section Breakdown List */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Section Overview</h4>
            {attempt.attemptSections.map((as, idx) => (
              <div key={as.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-cyan-400 uppercase">{as.section.type}</span>
                  <h5 className="font-semibold text-slate-200 text-sm">
                    {idx + 1}. {as.section.title}
                  </h5>
                </div>
                {as.status === 'COMPLETED' ? (
                  <span className="text-xs font-semibold px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-3 py-1 bg-amber-950 text-amber-400 border border-amber-800 rounded-full flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Incomplete
                  </span>
                )}
              </div>
            ))}
          </div>

          {error && (
            <div className="bg-red-950/60 border border-red-800/60 rounded-xl p-4 text-red-300 text-sm flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={() => navigate(`/assessment?examId=${attempt.examId}&attemptId=${attemptId}`)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm rounded-xl"
            >
              Return to Assessment
            </button>

            <button
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-lg flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting Attempt...' : 'Confirm & Submit Assessment'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};
