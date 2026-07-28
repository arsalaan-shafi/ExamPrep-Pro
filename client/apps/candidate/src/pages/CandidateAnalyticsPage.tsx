import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { apiClient } from '../api/apiClient';
import { BarChart3, TrendingUp, ShieldCheck, Award, Mic, Video, BookOpen, Keyboard } from 'lucide-react';

export interface CandidateAnalyticsData {
  totalAttempts: number;
  completedAttempts: number;
  averageOverallScore: number;
  averageNumericalScore: number;
  averageSjtScore: number;
  averageReadingScore: number;
  averageTypingWpm: number;
  averageSpokenScore: number;
  averageVideoScore: number;
  averageIntegrityScore: number;
  history: Array<{
    attemptId: string;
    examTitle: string;
    completedAt: string;
    overallScore: number;
    integrityScore: number;
  }>;
  topStrengths: string[];
  growthAreas: string[];
}

export const CandidateAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<CandidateAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get('/analytics/candidate')
      .then((res: any) => {
        if (res.data) setData(res.data);
      })
      .catch((err: any) => {
        setError(err?.message || 'Failed to fetch candidate analytics');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto py-16 text-center text-slate-400 text-xs font-semibold">
          Loading Candidate Performance Analytics & Skill Trends...
        </div>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto py-16 text-center text-red-400 text-xs font-semibold">
          {error || 'Failed to load candidate analytics'}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6 py-6 text-slate-100 font-sans animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-600/20 text-cyan-400 rounded-xl flex items-center justify-center border border-cyan-500/40">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Candidate Performance & Skill Analytics</h1>
              <p className="text-xs text-slate-400">Historical performance trends and module competency metrics</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs font-bold text-cyan-400">
              {data.completedAttempts} / {data.totalAttempts} Assessments Completed
            </span>
          </div>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Average Overall Score</span>
            <div className="text-2xl font-black text-cyan-400">{data.averageOverallScore}%</div>
          </div>
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Spoken English</span>
            <div className="text-2xl font-black text-purple-400">{data.averageSpokenScore}%</div>
          </div>
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Typing Speed</span>
            <div className="text-2xl font-black text-emerald-400">{data.averageTypingWpm} WPM</div>
          </div>
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Integrity Rating</span>
            <div className="text-2xl font-black text-amber-400">{data.averageIntegrityScore}%</div>
          </div>
        </div>

        {/* Module Skill Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <TrendingUp className="w-4 h-4" /> Assessment Module Competency Breakdown
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Numerical Reasoning</span>
              <span className="font-bold text-cyan-400">{data.averageNumericalScore}%</span>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Situational Judgment</span>
              <span className="font-bold text-cyan-400">{data.averageSjtScore}%</span>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Reading Comprehension</span>
              <span className="font-bold text-emerald-400">{data.averageReadingScore}%</span>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Video Presence</span>
              <span className="font-bold text-purple-400">{data.averageVideoScore}%</span>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Spoken Communication</span>
              <span className="font-bold text-purple-400">{data.averageSpokenScore}%</span>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Proctoring Integrity</span>
              <span className="font-bold text-emerald-400">{data.averageIntegrityScore}%</span>
            </div>
          </div>
        </div>

        {/* Assessment History Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Historical Assessment Attempts</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Exam Title</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Overall AI Score</th>
                  <th className="p-3">Integrity Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {data.history.map((h) => (
                  <tr key={h.attemptId} className="hover:bg-slate-850">
                    <td className="p-3 font-semibold text-slate-200">{h.examTitle}</td>
                    <td className="p-3 text-slate-400 font-mono">{new Date(h.completedAt).toLocaleDateString()}</td>
                    <td className="p-3 font-bold text-cyan-400">{h.overallScore}%</td>
                    <td className="p-3 font-bold text-emerald-400">{h.integrityScore}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};
