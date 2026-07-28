import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminAttemptApi, AdminAttemptItem } from '../api/adminAttemptApi';
import { ArrowLeft, ShieldCheck, Mic, Video, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';

export const AdminAttemptDetailPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;

    adminAttemptApi
      .getAttemptDetails(attemptId)
      .then((res: { success: boolean; data: any }) => {
        setAttempt(res.data);
      })
      .catch((err: any) => {
        setError(err?.message || 'Failed to fetch attempt details');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [attemptId]);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-slate-400 text-xs font-semibold">
        Loading Candidate Attempt & AI Analysis Details...
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="p-8 text-center text-red-400 text-xs font-semibold">
        {error || 'Candidate attempt not found'}
      </div>
    );
  }

  const ai = attempt.aiAnalysis;
  const comm = ai?.communicationScore;
  const video = ai?.videoScore;
  const integrityEvents: any[] = attempt.integrityEvents || [];

  return (
    <div className="p-6 space-y-6 text-slate-100 font-sans max-w-7xl mx-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/attempts')}
            className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Candidate Attempt Review & AI Audit</h1>
            <p className="text-xs text-slate-400">
              Candidate: <span className="text-cyan-400 font-semibold">{attempt.user?.name}</span> ({attempt.user?.email})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs font-mono text-cyan-400">
            Status: {attempt.status}
          </span>
          {ai && (
            <span
              className={`px-3 py-1 text-xs font-bold rounded-full border ${
                ai.riskLevel === 'LOW'
                  ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                  : 'bg-amber-950 text-amber-400 border-amber-800'
              }`}
            >
              Risk: {ai.riskLevel}
            </span>
          )}
        </div>
      </div>

      {ai && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Master AI Evaluation & Hiring Readiness
            </h2>
            <span className="text-2xl font-black text-white">{ai.overallScore}% Overall Score</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Recommendation</span>
              <div className="text-sm font-bold text-emerald-400">{ai.hiringReadiness}</div>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Communication Score</span>
              <div className="text-sm font-bold text-cyan-400">{ai.communicationScoreVal}%</div>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Video Presence Score</span>
              <div className="text-sm font-bold text-purple-400">{ai.videoScoreVal}%</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
          <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <Mic className="w-4 h-4" /> Spoken English Communication Breakdown
          </h3>

          {comm ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Pronunciation</span>
                  <span className="font-bold text-cyan-400">{comm.pronunciationScore}%</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Fluency</span>
                  <span className="font-bold text-cyan-400">{comm.fluencyScore}%</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Speaking Pace</span>
                  <span className="font-bold text-slate-200">{comm.speakingPaceWpm} WPM</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Confidence</span>
                  <span className="font-bold text-emerald-400">{comm.confidenceScore}%</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Filler Words</span>
                  <span className="font-bold text-amber-400">{comm.fillerWordsCount} instances</span>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Professional Tone</span>
                  <span className="font-bold text-purple-400">{comm.professionalTone}%</span>
                </div>
              </div>
              {comm.coachingFeedback && (
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 font-sans leading-relaxed">
                  <span className="font-bold text-cyan-400 block mb-1">AI Coaching Observation:</span>
                  {comm.coachingFeedback}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No spoken English AI evaluation logged yet.</p>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
          <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <Video className="w-4 h-4" /> Video Interview Visual Presence
          </h3>

          {video ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Eye Contact</span>
                <span className="font-bold text-purple-400">{video.eyeContactScore}%</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Head Pose</span>
                <span className="font-bold text-purple-400">{video.headPoseScore}%</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Facial Engagement</span>
                <span className="font-bold text-slate-200">{video.facialEngagementScore}%</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Attention Level</span>
                <span className="font-bold text-emerald-400">{video.attentionLevelScore}%</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Body Stability</span>
                <span className="font-bold text-slate-200">{video.bodyStabilityScore}%</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Presence Score</span>
                <span className="font-bold text-cyan-400">{video.professionalPresence}%</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No video interview AI evaluation logged yet.</p>
          )}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Proctoring Observation Timeline ({integrityEvents.length} Events)
          </h3>
          <span className="text-[10px] text-slate-400">Timestamped Objective Observations Only</span>
        </div>

        {integrityEvents.length > 0 ? (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {integrityEvents.map((evt) => (
              <div key={evt.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <AlertTriangle className={`w-3.5 h-3.5 ${evt.severity === 'HIGH' ? 'text-red-400' : 'text-amber-400'}`} />
                  <span className="font-semibold text-slate-200">{evt.details || evt.eventType}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">{new Date(evt.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-slate-950 rounded-xl text-center text-xs text-emerald-400 font-semibold border border-emerald-950">
            <CheckCircle2 className="w-4 h-4 mx-auto mb-1 inline mr-1" /> Clean candidate session — zero proctoring infractions observed.
          </div>
        )}
      </div>
    </div>
  );
};
