import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ShieldCheck, Clock, CheckSquare, ArrowRight, Lock, AlertTriangle } from 'lucide-react';

export const InstructionsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const examId = searchParams.get('examId');
  const attemptId = searchParams.get('attemptId');

  const [hasConsented, setHasConsented] = useState<boolean>(false);

  const handleBeginAssessment = () => {
    if (!hasConsented) return;
    navigate(`/assessment?examId=${examId}&attemptId=${attemptId}`);
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Step 2 of 2</span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">Assessment Rules & Honor Code</h1>
          <p className="text-slate-400 text-sm">Please read the proctoring guidelines carefully before starting.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-cyan-400" /> Exam Security & Compliance Terms
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400 mt-2 shrink-0" />
                <span>
                  <strong>Strict Time Limit:</strong> Each section has a server-authoritative countdown timer. Answers are auto-submitted upon section expiry.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400 mt-2 shrink-0" />
                <span>
                  <strong>Independent Work:</strong> You must complete this assessment alone without assistance, third-party software, or external aids.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400 mt-2 shrink-0" />
                <span>
                  <strong>Media Recording Consent:</strong> Video and spoken audio modules will record your webcam and microphone feed. Recordings are encrypted and uploaded in the background.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400 mt-2 shrink-0" />
                <span>
                  <strong>Persistent Progress:</strong> Your responses are automatically saved as you navigate between questions.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-amber-950/40 border border-amber-800/60 rounded-xl p-4 flex items-start gap-3 text-amber-200 text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p>
              Closing the browser window or navigating away during an active recording module will cause the current section to be locked.
            </p>
          </div>

          {/* Consent Checkbox */}
          <div className="pt-4 border-t border-slate-800">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasConsented}
                onChange={(e) => setHasConsented(e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded border-slate-700 text-cyan-600 focus:ring-cyan-500 bg-slate-950"
              />
              <span className="text-sm font-semibold text-slate-200">
                I agree to the proctoring rules, media recording terms, and honor code policy.
              </span>
            </label>
          </div>

          <button
            onClick={handleBeginAssessment}
            disabled={!hasConsented}
            className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-semibold text-base rounded-xl shadow-lg transition flex items-center justify-center gap-2"
          >
            Enter Assessment Engine <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Layout>
  );
};
