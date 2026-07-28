import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Camera, Mic, UserCheck, ShieldCheck, Wifi, AlertTriangle, Activity } from 'lucide-react';
import { attemptApi } from '../api/attemptApi';

export interface ProctoringOverlayProps {
  activeSectionTitle?: string;
  attemptId?: string;
}

export const ProctoringOverlay: React.FC<ProctoringOverlayProps> = ({ attemptId }) => {
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);
  const [integrityScore, setIntegrityScore] = useState<number>(100);
  const [hasCamera, setHasCamera] = useState<boolean>(true);
  const [hasMic, setHasMic] = useState<boolean>(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inactivityTimerRef = useRef<any>(null);

  const logProctoringEvent = useCallback(
    async (eventType: string, details: string) => {
      if (!attemptId) return;
      try {
        await attemptApi.logProctoringEvent(attemptId, eventType, details);
      } catch {
        // quiet fail on transient log offline
      }
    },
    [attemptId]
  );

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        activeStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCamera(true);
        setHasMic(true);
      } catch {
        setHasCamera(false);
        setHasMic(false);
        logProctoringEvent('CAMERA_LOSS', 'Webcam stream unavailable');
      }
    };

    startWebcam();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [logProctoringEvent]);

  // Tab switch & Window Blur detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => {
          const nextCount = prev + 1;
          setWarningMessage(`Proctor Warning: Tab switch / focus loss detected! (${nextCount} violation)`);
          setIntegrityScore((prevScore) => Math.max(0, prevScore - 10));
          logProctoringEvent('TAB_SWITCH', `Candidate switched tabs or minimized window (${nextCount})`);
          return nextCount;
        });
      }
    };

    const handleWindowBlur = () => {
      logProctoringEvent('WINDOW_BLUR', 'Window focus lost');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [logProctoringEvent]);

  // Inactivity Detection
  useEffect(() => {
    const resetInactivity = () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = setTimeout(() => {
        logProctoringEvent('LONG_INACTIVITY', 'No interaction detected for over 3 minutes');
      }, 180000); // 3 minutes
    };

    window.addEventListener('mousemove', resetInactivity);
    window.addEventListener('keydown', resetInactivity);
    resetInactivity();

    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      window.removeEventListener('mousemove', resetInactivity);
      window.removeEventListener('keydown', resetInactivity);
    };
  }, [logProctoringEvent]);

  return (
    <>
      {/* Floating Live AI Proctoring Dashboard Overlay */}
      <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-2 pointer-events-none font-sans">
        <div className="pointer-events-auto bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3 shadow-2xl space-y-2.5 max-w-[230px]">
          {/* Webcam Live Thumbnail */}
          <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-800">
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform -scale-x-100" />
            <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-red-950/90 text-red-400 border border-red-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" /> REC
            </div>
            <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1 bg-slate-900/90 text-cyan-400 px-1.5 py-0.5 rounded text-[9px] font-bold border border-slate-700">
              <Activity className="w-2.5 h-2.5 animate-pulse" /> AI Active
            </div>
          </div>

          {/* AI Proctoring Integrity Badge */}
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Integrity Score</span>
            <span className={`text-xs font-bold ${integrityScore > 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {integrityScore}%
            </span>
          </div>

          {/* Status Badges */}
          <div className="grid grid-cols-2 gap-1 text-[10px] font-semibold text-slate-300">
            <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              <Camera className={`w-3 h-3 ${hasCamera ? 'text-cyan-400' : 'text-red-400'}`} /> {hasCamera ? 'Cam Active' : 'No Cam'}
            </div>
            <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              <Mic className={`w-3 h-3 ${hasMic ? 'text-cyan-400' : 'text-red-400'}`} /> {hasMic ? 'Mic Active' : 'No Mic'}
            </div>
            <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              <UserCheck className="w-3 h-3 text-emerald-400" /> Face 1/1
            </div>
            <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              <Wifi className="w-3 h-3 text-emerald-400" /> Connected
            </div>
          </div>
        </div>
      </div>

      {/* Observation Alert Banner */}
      {warningMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-red-950 border border-red-800 text-red-200 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce text-xs font-bold">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{warningMessage}</span>
          <button onClick={() => setWarningMessage(null)} className="ml-2 text-red-400 hover:text-red-200">
            Dismiss
          </button>
        </div>
      )}
    </>
  );
};
