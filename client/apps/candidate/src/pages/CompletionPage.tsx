import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { CheckCircle2, ShieldCheck, ArrowRight, Award } from 'lucide-react';

export const CompletionPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const attemptId = searchParams.get('attemptId');

  return (
    <Layout>
      <div className="max-w-2xl mx-auto text-center space-y-6 py-12">
        <div className="w-24 h-24 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/40 shadow-2xl shadow-emerald-950">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">Assessment Submitted Successfully</h1>
          <p className="text-slate-400 text-sm">
            Thank you for completing your evaluation. Your responses and recordings have been encrypted and submitted.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-left space-y-3 shadow-xl">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Submission Receipt</h3>
          <div className="flex items-center justify-between text-sm py-1 border-b border-slate-800">
            <span className="text-slate-400">Attempt ID</span>
            <span className="font-mono text-cyan-400 text-xs">{attemptId || 'UNKNOWN'}</span>
          </div>
          <div className="flex items-center justify-between text-sm py-1 border-b border-slate-800">
            <span className="text-slate-400">Submitted At</span>
            <span className="text-slate-200 text-xs font-mono">{new Date().toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-sm py-1">
            <span className="text-slate-400">Status</span>
            <span className="text-emerald-400 font-semibold text-xs uppercase">COMPLETED & VERIFIED</span>
          </div>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="px-8 py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 mx-auto"
        >
          Return to Dashboard <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </Layout>
  );
};
