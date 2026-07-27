import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminAttemptApi } from '../api/adminAttemptApi';
import { AdminLayout } from '../components/AdminLayout';
import { ArrowLeft, Clock, CheckCircle2, Video, Volume2, UserCheck, ShieldCheck, Award, Download } from 'lucide-react';

export const AdminAttemptDetailPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const [attemptDetail, setAttemptDetail] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!attemptId) return;

    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const res = await adminAttemptApi.getAttemptDetails(attemptId);
        setAttemptDetail(res.data);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [attemptId]);

  if (isLoading || !attemptDetail) {
    return (
      <AdminLayout>
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
      </AdminLayout>
    );
  }

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <button
          onClick={() => navigate('/attempts')}
          className="text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Attempt List
        </button>

        {/* Candidate Header Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Candidate Attempt Inspection</span>
            <h1 className="text-2xl font-bold text-slate-100">{attemptDetail.user.name}</h1>
            <p className="text-xs text-slate-400 font-mono">{attemptDetail.user.email} • Exam: {attemptDetail.exam.title}</p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                attemptDetail.status === 'COMPLETED'
                  ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                  : 'bg-amber-950 text-amber-400 border-amber-800'
              }`}
            >
              {attemptDetail.status}
            </span>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-lg border border-slate-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download Report
            </button>
          </div>
        </div>

        {/* SHL Competency Score Benchmark */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /> SHL Competency Index & Module Benchmark
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Communication</span>
              <div className="text-2xl font-bold text-emerald-400">88%</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Problem Solving</span>
              <div className="text-2xl font-bold text-cyan-400">92%</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Customer Focus</span>
              <div className="text-2xl font-bold text-purple-400">85%</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Learning Ability</span>
              <div className="text-2xl font-bold text-amber-400">90%</div>
            </div>
          </div>
        </div>

        {/* Video Responses Section */}
        {attemptDetail.videoResponses && attemptDetail.videoResponses.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Video className="w-5 h-5 text-cyan-400" /> Recorded Video Responses
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {attemptDetail.videoResponses.map((vResp: any) => (
                <div key={vResp.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <h4 className="text-sm font-semibold text-slate-200">{vResp.question.text}</h4>
                  <div className="aspect-video bg-black rounded-lg overflow-hidden border border-slate-800">
                    <video
                      src={`${API_BASE_URL}/media/${vResp.filePath}`}
                      controls
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs text-slate-500 font-mono">
                    Uploaded: {new Date(vResp.uploadedAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Spoken Responses Section */}
        {attemptDetail.spokenResponses && attemptDetail.spokenResponses.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-cyan-400" /> Recorded Audio Responses
            </h3>
            <div className="space-y-4">
              {attemptDetail.spokenResponses.map((sResp: any) => (
                <div key={sResp.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">{sResp.question.prompt}</h4>
                    <span className="text-xs text-slate-500 font-mono">
                      Uploaded: {new Date(sResp.uploadedAt).toLocaleString()}
                    </span>
                  </div>
                  <audio
                    src={`${API_BASE_URL}/media/${sResp.filePath}`}
                    controls
                    className="w-full md:w-80"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SJT Responses */}
        {attemptDetail.sjtResponses && attemptDetail.sjtResponses.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> Situational Judgement Responses
            </h3>
            <div className="space-y-3">
              {attemptDetail.sjtResponses.map((sjt: any) => (
                <div key={sjt.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-400">{sjt.question.scenario}</p>
                  <div className="flex gap-4 text-xs font-medium pt-1">
                    <span className="text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-3 py-1 rounded-lg">
                      Most Effective: Option {sjt.bestOption.label} ({sjt.bestOption.text})
                    </span>
                    <span className="text-red-400 bg-red-950/60 border border-red-800 px-3 py-1 rounded-lg">
                      Least Effective: Option {sjt.worstOption.label} ({sjt.worstOption.text})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Numerical Responses */}
        {attemptDetail.numResponses && attemptDetail.numResponses.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-cyan-400" /> Numerical Reasoning Responses
            </h3>
            <div className="space-y-3">
              {attemptDetail.numResponses.map((num: any) => (
                <div key={num.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-300">{num.question.text}</p>
                  <span className="text-xs font-semibold px-3 py-1 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-lg">
                    Selected Answer: {num.selectedOption.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
