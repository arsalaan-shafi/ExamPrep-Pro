import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ShieldCheck, Cpu, Lock, FileText, ArrowRight, ArrowLeft, CheckSquare } from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const examId = searchParams.get('examId');
  const attemptId = searchParams.get('attemptId');

  const [step, setStep] = useState<number>(1);
  const [optOutAI, setOptOutAI] = useState<boolean>(false);
  const [agreedTerms, setAgreedTerms] = useState<boolean>(false);

  const handleNext = () => {
    if (step < 3) {
      setStep((prev) => prev + 1);
    } else {
      navigate(`/verify-identity?examId=${examId}&attemptId=${attemptId}`);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Candidate Onboarding • Step {step} of 3</span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">
            {step === 1 && 'AI Disclosure & Data Privacy'}
            {step === 2 && 'Scoring Preferences & Video Retention'}
            {step === 3 && 'Final Policy Confirmation'}
          </h1>
          <p className="text-slate-400 text-sm">SHL / AMCAT Standard Assessment Terms</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-slate-950 rounded-xl border border-slate-800">
                <Cpu className="w-8 h-8 text-cyan-400 shrink-0" />
                <div>
                  <h3 className="font-semibold text-slate-200 text-sm">Automated AI Analytics Disclosure</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    This evaluation utilizes artificial intelligence models to assist in audio transcription, speech metrics, and behavioral analysis.
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-slate-300 leading-relaxed">
                <h4 className="font-semibold text-slate-100">Data Collection Scope</h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-400">
                  <li>Webcam video recordings during interview modules.</li>
                  <li>Microphone audio recordings during spoken tasks.</li>
                  <li>Keystroke and response timing metadata for integrity checks.</li>
                </ul>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-slate-950 rounded-xl border border-slate-800">
                <Lock className="w-8 h-8 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="font-semibold text-slate-200 text-sm">Video Deletion & Retention Guarantee</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    All recorded video and audio responses are automatically purged from system storage 30 days after evaluation completion.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={optOutAI}
                    onChange={(e) => setOptOutAI(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-slate-700 bg-slate-900 text-cyan-600"
                  />
                  <span className="text-xs font-semibold text-slate-300">
                    Request Manual Human Evaluator Scoring (Opt-out of automated AI speech pre-scoring)
                  </span>
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-slate-950 rounded-xl border border-slate-800">
                <FileText className="w-8 h-8 text-cyan-400 shrink-0" />
                <div>
                  <h3 className="font-semibold text-slate-200 text-sm">Assessment Terms of Service</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    By proceeding, you confirm that your responses will be submitted under the honor code protocol.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    className="w-5 h-5 mt-0.5 rounded border-slate-700 bg-slate-900 text-cyan-600"
                  />
                  <span className="text-xs font-semibold text-slate-200">
                    I acknowledge all disclosures, video retention policies, and agree to begin the identity verification process.
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Navigation Control */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setStep((prev) => Math.max(1, prev - 1))}
              disabled={step === 1}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl disabled:opacity-40 flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <button
              onClick={handleNext}
              disabled={step === 3 && !agreedTerms}
              className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm rounded-xl shadow-lg disabled:opacity-40 flex items-center gap-2"
            >
              {step === 3 ? 'Proceed to Identity Verification' : 'Continue'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};
