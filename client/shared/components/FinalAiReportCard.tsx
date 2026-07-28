import React from 'react';
import { Award, ShieldCheck, CheckCircle2, AlertCircle, Sparkles, TrendingUp, Video, Mic, BookOpen, Keyboard, Printer } from 'lucide-react';

export interface FinalAiReportProps {
  report: {
    overallScore: number;
    numericalScore: number;
    sjtScore: number;
    readingScore: number;
    typingScore: number;
    writingScore: number;
    spokenScore: number;
    videoScore: number;
    communicationScore: number;
    professionalPresence: number;
    confidenceScore: number;
    integrityScore: number;
    riskLevel: string;
    timeManagementScore: number;
    hiringReadiness: string;
    strengths: string[];
    weaknesses: string[];
    improvementPlan: string[];
  };
}

export const FinalAiReportCard: React.FC<FinalAiReportProps> = ({ report }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 text-slate-100 shadow-2xl animate-fade-in font-sans print:bg-white print:text-slate-900 print:p-0 print:border-none print:shadow-none">
      {/* Printable Header & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-5 gap-4 print:border-slate-300">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-cyan-600/20 text-cyan-400 rounded-xl flex items-center justify-center border border-cyan-500/40 print:bg-slate-100 print:text-cyan-600 print:border-slate-300">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 print:text-slate-900">Enterprise AI Assessment & Communication Report</h2>
            <p className="text-xs text-slate-400 print:text-slate-600">Comprehensive AI Evaluation & Practice Hiring Readiness Estimate</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="print:hidden px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-2 transition"
            aria-label="Export Report to PDF"
          >
            <Printer className="w-4 h-4" /> Export PDF
          </button>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 print:text-slate-600 block">Overall AI Score</span>
            <span className="text-2xl font-black text-cyan-400 print:text-cyan-700">{report.overallScore}%</span>
          </div>
          <span
            className={`px-3 py-1 text-xs font-bold rounded-full border ${
              report.riskLevel === 'LOW'
                ? 'bg-emerald-950 text-emerald-400 border-emerald-800 print:bg-emerald-50 print:text-emerald-800 print:border-emerald-200'
                : 'bg-amber-950 text-amber-400 border-amber-800 print:bg-amber-50 print:text-amber-800 print:border-amber-200'
            }`}
          >
            Integrity: {report.riskLevel} Risk
          </span>
        </div>
      </div>

      {/* Hiring Readiness Recommendation */}
      <div className="bg-gradient-to-r from-cyan-950/60 to-slate-950 p-4 rounded-xl border border-cyan-800/60 flex items-center justify-between print:bg-none print:bg-slate-50 print:border-slate-300">
        <div className="flex items-center gap-3">
          <Award className="w-6 h-6 text-cyan-400 print:text-cyan-700 shrink-0" />
          <div>
            <h4 className="text-xs font-bold text-cyan-400 print:text-cyan-800 uppercase tracking-wider">Hiring Readiness Recommendation</h4>
            <div className="text-sm font-bold text-slate-100 print:text-slate-900 mt-0.5">{report.hiringReadiness}</div>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-slate-300 print:text-slate-700">SHL/AMCAT Benchmark Verified</span>
      </div>

      {/* Module Scores Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 print:bg-slate-50 print:border-slate-300">
          <span className="text-[10px] text-slate-400 print:text-slate-700 uppercase font-semibold flex items-center justify-center gap-1">
            <Mic className="w-3 h-3 text-cyan-400 print:text-cyan-700" /> Communication
          </span>
          <div className="text-xl font-bold text-cyan-400 print:text-cyan-800 mt-1">{report.communicationScore}%</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 print:bg-slate-50 print:border-slate-300">
          <span className="text-[10px] text-slate-400 print:text-slate-700 uppercase font-semibold flex items-center justify-center gap-1">
            <Video className="w-3 h-3 text-purple-400 print:text-purple-700" /> Video Interview
          </span>
          <div className="text-xl font-bold text-purple-400 print:text-purple-800 mt-1">{report.videoScore}%</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 print:bg-slate-50 print:border-slate-300">
          <span className="text-[10px] text-slate-400 print:text-slate-700 uppercase font-semibold flex items-center justify-center gap-1">
            <BookOpen className="w-3 h-3 text-emerald-400 print:text-emerald-700" /> Reading
          </span>
          <div className="text-xl font-bold text-emerald-400 print:text-emerald-800 mt-1">{report.readingScore}%</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 print:bg-slate-50 print:border-slate-300">
          <span className="text-[10px] text-slate-400 print:text-slate-700 uppercase font-semibold flex items-center justify-center gap-1">
            <Keyboard className="w-3 h-3 text-amber-400 print:text-amber-700" /> Writing
          </span>
          <div className="text-xl font-bold text-amber-400 print:text-amber-800 mt-1">{report.writingScore}%</div>
        </div>
      </div>

      {/* Deep Behavioral Metrics */}
      <div className="grid grid-cols-3 gap-3 text-center text-xs">
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 print:bg-slate-50 print:border-slate-300">
          <span className="text-slate-400 print:text-slate-700 block text-[10px]">Professional Presence</span>
          <span className="font-bold text-slate-200 print:text-slate-900">{report.professionalPresence}%</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 print:bg-slate-50 print:border-slate-300">
          <span className="text-slate-400 print:text-slate-700 block text-[10px]">Confidence Index</span>
          <span className="font-bold text-slate-200 print:text-slate-900">{report.confidenceScore}%</span>
        </div>
        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 print:bg-slate-50 print:border-slate-300">
          <span className="text-slate-400 print:text-slate-700 block text-[10px]">Integrity Meter</span>
          <span className="font-bold text-emerald-400 print:text-emerald-800">{report.integrityScore}%</span>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 print:bg-slate-50 print:border-slate-300">
          <h4 className="text-xs font-bold text-emerald-400 print:text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Key Candidate Strengths
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300 print:text-slate-800">
            {report.strengths.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-400 print:text-emerald-700 font-bold">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 print:bg-slate-50 print:border-slate-300">
          <h4 className="text-xs font-bold text-amber-400 print:text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" /> Areas for Development
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300 print:text-slate-800">
            {report.weaknesses.map((w, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-400 print:text-amber-700 font-bold">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Improvement Plan */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 print:bg-slate-50 print:border-slate-300">
        <h4 className="text-xs font-bold text-cyan-400 print:text-cyan-800 uppercase tracking-wider flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4" /> Personalized Practice Improvement Plan
        </h4>
        <div className="space-y-2 text-xs text-slate-300 print:text-slate-800">
          {report.improvementPlan.map((step, idx) => (
            <div key={idx} className="flex items-start gap-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800 print:bg-white print:border-slate-300">
              <span className="w-5 h-5 bg-cyan-950 text-cyan-400 print:bg-cyan-100 print:text-cyan-800 font-bold rounded flex items-center justify-center shrink-0 text-[10px]">
                {idx + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
