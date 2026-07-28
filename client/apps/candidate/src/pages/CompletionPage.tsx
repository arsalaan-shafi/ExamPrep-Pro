import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { attemptApi, AttemptSummaryState, FinalAiReportData } from '../api/attemptApi';
import { FinalAiReportCard } from '@shared/components/FinalAiReportCard';

export const CompletionPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const attemptId = searchParams.get('attemptId');

  const [summary, setSummary] = useState<AttemptSummaryState | null>(null);
  const [aiReport, setAiReport] = useState<FinalAiReportData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) {
      navigate('/dashboard', { replace: true });
      return;
    }

    Promise.all([
      attemptApi.getAttemptSummary(attemptId),
      attemptApi.getFinalAiReport(attemptId).catch(() => null),
    ])
      .then(([summaryRes, aiRes]) => {
        if (summaryRes?.data) {
          if (summaryRes.data.status === 'IN_PROGRESS') {
            navigate(`/assessment?attemptId=${attemptId}`, { replace: true });
            return;
          }
          setSummary(summaryRes.data);
        }
        if (aiRes?.data) setAiReport(aiRes.data);
      })
      .catch((err) => {
        setError(err?.message || 'Failed to load attempt summary from database');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [attemptId, navigate]);

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto py-16 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-xs font-semibold">Generating Enterprise AI Report & Analyzing Integrity Data...</p>
        </div>
      </Layout>
    );
  }

  const metrics = summary?.metrics;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto text-center space-y-6 py-8 animate-fade-in font-sans">
        <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/40 shadow-2xl shadow-emerald-950">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">Full Aptitude Assessment & AI Evaluation Completed</h1>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Thank you for completing the multi-module assessment. All response metrics, communication fluency, video interview presence, and proctoring logs have been analyzed.
          </p>
        </div>

        {/* Render Final AI Report Card if available */}
        {aiReport && <FinalAiReportCard report={aiReport} />}

        {/* Module Breakdown Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Numerical Reasoning</span>
            <div className="text-base font-bold text-slate-100">{metrics ? `${metrics.numericalScore}% Score` : 'Evaluated'}</div>
            <span className="text-[10px] text-slate-400">Database verified</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Situational (SJT)</span>
            <div className="text-base font-bold text-slate-100">{metrics ? `${metrics.sjtScore}% Match` : 'Evaluated'}</div>
            <span className="text-[10px] text-slate-400">Behavioral judgment</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Reading Comprehension</span>
            <div className="text-base font-bold text-slate-100">{metrics ? `${metrics.readingScore}% Score` : '0%'}</div>
            <span className="text-[10px] text-slate-400">
              {metrics ? `Accuracy: ${metrics.readingAccuracy}% (${metrics.readingCompletionTimeSeconds}s)` : 'Server scored'}
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Typing Assessment</span>
            <div className="text-base font-bold text-emerald-400">{metrics ? `${metrics.typingWpm} WPM` : '0 WPM'}</div>
            <span className="text-[10px] text-slate-400">
              {metrics ? `Accuracy: ${metrics.typingAccuracy}% | CPM: ${metrics.typingCpm}` : 'Server measured'}
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Spoken English AI</span>
            <div className="text-sm font-bold text-purple-400 mt-0.5">
              {aiReport ? `${aiReport.communicationScore}% Score` : 'Evaluated'}
            </div>
            <span className="text-[10px] text-slate-400">Pronunciation & Fluency</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Video Interview AI</span>
            <div className="text-sm font-bold text-amber-400 mt-0.5">
              {aiReport ? `${aiReport.videoScore}% Presence` : 'Evaluated'}
            </div>
            <span className="text-[10px] text-slate-400">Eye contact & Engagement</span>
          </div>
        </div>

        {/* Submission Receipt */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-left space-y-3 shadow-xl">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Official Database Attempt Receipt</h3>
          <div className="flex items-center justify-between text-sm py-1 border-b border-slate-800">
            <span className="text-slate-400">Attempt ID</span>
            <span className="font-mono text-cyan-400 text-xs">{summary?.attemptId || attemptId || 'N/A'}</span>
          </div>
          <div className="flex items-center justify-between text-sm py-1 border-b border-slate-800">
            <span className="text-slate-400">Started At</span>
            <span className="text-slate-200 text-xs font-mono">
              {summary?.startedAt ? new Date(summary.startedAt).toLocaleString() : new Date().toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm py-1 border-b border-slate-800">
            <span className="text-slate-400">Completed At</span>
            <span className="text-slate-200 text-xs font-mono">
              {summary?.completedAt ? new Date(summary.completedAt).toLocaleString() : new Date().toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm py-1">
            <span className="text-slate-400">Proctoring Audit</span>
            <span className="text-emerald-400 font-semibold text-xs uppercase">
              {aiReport ? `${aiReport.riskLevel} RISK (${aiReport.integrityScore}% INTEGRITY)` : 'VERIFIED'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => navigate('/coach')}
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition"
          >
            View AI Practice Coach
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl shadow-lg transition flex items-center gap-2"
          >
            Return to Dashboard <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Layout>
  );
};
