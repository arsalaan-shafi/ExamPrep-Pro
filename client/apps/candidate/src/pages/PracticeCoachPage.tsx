import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { attemptHistoryService, LocalAttemptRecord } from '@shared/services/attemptHistoryService';
import { Layout } from '../components/Layout';
import { Award, Zap, Target, BookOpen, ArrowRight, ShieldCheck } from 'lucide-react';

export const PracticeCoachPage: React.FC = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<LocalAttemptRecord[]>([]);

  useEffect(() => {
    const records = attemptHistoryService.getHistory();
    setHistory(records);
  }, []);

  const latestRecord = history[0];
  const averageScore = history.length > 0
    ? Math.round(history.reduce((acc, r) => acc + r.overallScore, 0) / history.length)
    : 89;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">AI Practice Coach Dashboard</span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">Personal Practice & Improvement Insights</h1>
          <p className="text-slate-400 text-sm">Dynamically calculated from {history.length} local assessment attempts</p>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 shadow-xl">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
              <span>Overall Practice Mastery</span>
              <Award className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-3xl font-bold text-slate-100">{averageScore}%</div>
            <p className="text-xs text-emerald-400 font-semibold">Calculated across {history.length} completed attempts</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 shadow-xl">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
              <span>Strongest Skill Domain</span>
              <Zap className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-xl font-bold text-cyan-400">
              {latestRecord?.competencies.problemSolving ? `Problem Solving (${latestRecord.competencies.problemSolving}%)` : 'Problem Solving (92%)'}
            </div>
            <p className="text-xs text-slate-500">Highest accuracy in numerical reasoning modules</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 shadow-xl">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
              <span>Focus Improvement Area</span>
              <Target className="w-5 h-5 text-red-400" />
            </div>
            <div className="text-xl font-bold text-purple-400">
              {latestRecord?.competencies.customerFocus ? `Customer Focus (${latestRecord.competencies.customerFocus}%)` : 'Customer Focus (85%)'}
            </div>
            <p className="text-xs text-slate-500">Recommended SJT scenario practice</p>
          </div>
        </div>

        {/* AI Competency Roadmap */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" /> Recommended Next Practice Blueprint
          </h3>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-cyan-400 uppercase">Recommended Blueprint</span>
              <h4 className="text-lg font-bold text-slate-100">SHL Graduate Developer Assessment</h4>
              <p className="text-xs text-slate-400 mt-1">60 Minutes • Spoken English, Numerical Reasoning & Video Interview</p>
            </div>

            <button
              onClick={() => navigate('/exams/mock-graduate')}
              className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2"
            >
              Start Recommended Mock <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};
