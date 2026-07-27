import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examApi, CandidateExamDetail } from '../api/examApi';
import { attemptApi } from '../api/attemptApi';
import { Layout } from '../components/Layout';
import { useToast } from '../contexts/ToastContext';
import { Clock, ShieldCheck, FileText, ArrowRight } from 'lucide-react';

export const ExamDetailsPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [exam, setExam] = useState<CandidateExamDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isStarting, setIsStarting] = useState<boolean>(false);

  useEffect(() => {
    if (!examId) return;
    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const res = await examApi.getExamById(examId);
        setExam(res.data);
      } catch (err: any) {
        showToast(err?.message || 'Failed to load assessment specification', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [examId, showToast]);

  const handleStartAttempt = async () => {
    if (!examId) return;
    setIsStarting(true);
    try {
      const res = await attemptApi.createAttempt(examId);
      const attempt = res.data;
      showToast('Assessment attempt initialized', 'success');
      navigate(`/onboarding?examId=${examId}&attemptId=${attempt.id}`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to start assessment attempt', 'error');
    } finally {
      setIsStarting(false);
    }
  };

  if (isLoading || !exam) {
    return (
      <Layout>
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse max-w-4xl mx-auto" />
      </Layout>
    );
  }

  const totalTimeSeconds = exam.sections.reduce((acc: number, sec: any) => acc + (sec.timeLimitSeconds || 0), 0);
  const totalMinutes = Math.ceil(totalTimeSeconds / 60);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Hero */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 shadow-2xl">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-1 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-full">
              SHL / AMCAT Verified Blueprint
            </span>
          </div>

          <h1 className="text-3xl font-bold text-slate-100">{exam.title}</h1>
          <p className="text-slate-400 text-sm leading-relaxed">{exam.description || 'Enterprise talent assessment suite.'}</p>

          <div className="flex flex-wrap gap-6 pt-4 border-t border-slate-800 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Est. Duration: <strong>{totalMinutes} Minutes</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Sections: <strong>{exam.sections.length} Modules</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Proctoring: <strong>AI & Identity Match</strong></span>
            </div>
          </div>
        </div>

        {/* Section Modules */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Assessment Modules</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exam.sections.map((sec: any) => (
              <div key={sec.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{sec.type}</span>
                  <span className="text-xs text-slate-500 font-mono">
                    {sec.timeLimitSeconds ? `${Math.floor(sec.timeLimitSeconds / 60)} mins` : 'Untimed'}
                  </span>
                </div>
                <h4 className="font-bold text-slate-100 text-sm">{sec.title}</h4>
              </div>
            ))}
          </div>
        </div>

        {/* Start Assessment CTA */}
        <div className="flex justify-end pt-4">
          <button
            onClick={handleStartAttempt}
            disabled={isStarting}
            className="px-8 py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm rounded-xl shadow-xl shadow-cyan-900/40 flex items-center gap-2 disabled:opacity-50"
          >
            {isStarting ? 'Initializing Onboarding...' : 'Begin Candidate Onboarding'}
            {!isStarting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </Layout>
  );
};
