import React, { useEffect, useState } from 'react';
import { adminApiClient } from '../api/adminApiClient';
import { BarChart3, Users, CheckCircle2, ShieldCheck, Award, AlertTriangle } from 'lucide-react';

export interface AdminAnalyticsData {
  totalAttempts: number;
  completedAttempts: number;
  completionRatePercent: number;
  averagePlatformScore: number;
  hiringReadinessDistribution: {
    recommended: number;
    focusAreas: number;
    requiresPractice: number;
  };
  integrityRiskDistribution: {
    low: number;
    medium: number;
    high: number;
  };
  moduleAverages: {
    numerical: number;
    sjt: number;
    reading: number;
    typing: number;
    spoken: number;
    video: number;
  };
  recentIntegrityEventsCount: number;
}

export const AdminAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApiClient
      .get('/analytics/admin')
      .then((res: any) => {
        if (res.data) setData(res.data);
      })
      .catch((err: any) => {
        setError(err?.message || 'Failed to fetch admin analytics');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-slate-400 text-xs font-semibold">
        Loading Platform-Wide Candidate Analytics & Performance Distribution...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center text-red-400 text-xs font-semibold">
        {error || 'Failed to load admin analytics'}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 text-slate-100 font-sans max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-600/20 text-cyan-400 rounded-xl flex items-center justify-center border border-cyan-500/40">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Platform Executive Analytics</h1>
            <p className="text-xs text-slate-400">Candidate completion trends, integrity risk, and hiring readiness distribution</p>
          </div>
        </div>
      </div>

      {/* Top Metric Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Assessments</span>
          <div className="text-2xl font-black text-cyan-400">{data.totalAttempts}</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Completion Rate</span>
          <div className="text-2xl font-black text-emerald-400">{data.completionRatePercent}%</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Average Platform Score</span>
          <div className="text-2xl font-black text-purple-400">{data.averagePlatformScore}%</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1 shadow-lg">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Integrity Events Logged</span>
          <div className="text-2xl font-black text-amber-400">{data.recentIntegrityEventsCount}</div>
        </div>
      </div>

      {/* Hiring Readiness & Integrity Risk Distributions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <Award className="w-4 h-4" /> Hiring Readiness Distribution
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="font-semibold text-slate-200">Recommended for Next Stage (85%+)</span>
              <span className="font-bold text-emerald-400">{data.hiringReadinessDistribution.recommended} candidates</span>
            </div>
            <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="font-semibold text-slate-200">Recommended with Focus Areas (70-84%)</span>
              <span className="font-bold text-amber-400">{data.hiringReadinessDistribution.focusAreas} candidates</span>
            </div>
            <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="font-semibold text-slate-200">Requires Further Practice (&lt;70%)</span>
              <span className="font-bold text-red-400">{data.hiringReadinessDistribution.requiresPractice} candidates</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <ShieldCheck className="w-4 h-4" /> Proctoring Integrity Risk Breakdown
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="font-semibold text-slate-200">Low Risk (Clean Session)</span>
              <span className="font-bold text-emerald-400">{data.integrityRiskDistribution.low} candidates</span>
            </div>
            <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="font-semibold text-slate-200">Medium Risk (Minor Focus Loss)</span>
              <span className="font-bold text-amber-400">{data.integrityRiskDistribution.medium} candidates</span>
            </div>
            <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="font-semibold text-slate-200">High Risk (Multiple Violations)</span>
              <span className="font-bold text-red-400">{data.integrityRiskDistribution.high} candidates</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
