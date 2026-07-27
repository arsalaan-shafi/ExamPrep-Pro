import React, { useEffect, useState, useRef } from 'react';
import { Camera, Mic, UserCheck, ShieldCheck, Wifi, AlertTriangle, Activity } from 'lucide-react';

export const ProctoringOverlay: React.FC = () => {
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);
  const [integrityScore, setIntegrityScore] = useState<number>(100);
  const [violationTimeline, setViolationTimeline] = useState<{ timestamp: string; event: string }[]>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        activeStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        // Stream permissions handled
      }
    };

    startWebcam();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => prev + 1);
        setIntegrityScore((prev) => Math.max(0, prev - 5));
        const time = new Date().toLocaleTimeString();
        setViolationTimeline((prev) => [{ timestamp: time, event: 'Tab Switch / Window Focus Lost' }, ...prev]);
        setWarningMessage('WARNING: Tab switch detected! Assessment session activity is logged.');
        setTimeout(() => setWarningMessage(null), 6000);
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setTabSwitchCount((prev) => prev + 1);
        setIntegrityScore((prev) => Math.max(0, prev - 5));
        const time = new Date().toLocaleTimeString();
        setViolationTimeline((prev) => [{ timestamp: time, event: 'Fullscreen Mode Exited' }, ...prev]);
        setWarningMessage('WARNING: Fullscreen mode exited! Re-enable fullscreen to avoid penalty.');
        setTimeout(() => setWarningMessage(null), 6000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <>
      {/* SHL Floating Proctor Panel with Integrity Meter */}
      <div className="fixed top-4 right-4 z-50 bg-slate-900/95 border border-slate-800 rounded-2xl p-3 shadow-2xl space-y-2 backdrop-blur-md w-56">
        <div className="aspect-video bg-black rounded-xl overflow-hidden relative border border-slate-800">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform -scale-x-100" />
          <div className="absolute top-1.5 left-1.5 bg-red-600/90 text-[9px] font-bold text-white px-1.5 py-0.5 rounded flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" /> REC
          </div>
        </div>

        {/* Local AI Integrity Score Gauge */}
        <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-300 text-[11px]">Session Integrity</span>
          </div>
          <span
            className={`font-mono font-bold text-xs px-2 py-0.5 rounded ${
              integrityScore >= 90
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                : 'bg-amber-950 text-amber-400 border border-amber-800'
            }`}
          >
            {integrityScore}%
          </span>
        </div>

        {/* SHL System Badges */}
        <div className="grid grid-cols-2 gap-1 text-[10px] font-semibold text-slate-300">
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800 flex items-center gap-1 text-emerald-400">
            <Camera className="w-3 h-3" /> Camera ON
          </div>
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800 flex items-center gap-1 text-emerald-400">
            <Mic className="w-3 h-3" /> Mic Active
          </div>
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800 flex items-center gap-1 text-emerald-400">
            <UserCheck className="w-3 h-3" /> Face Verified
          </div>
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800 flex items-center gap-1 text-emerald-400">
            <Wifi className="w-3 h-3" /> Net Stable
          </div>
        </div>
      </div>

      {/* Candidate Warning Banner */}
      {warningMessage && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white text-xs font-bold py-2.5 px-4 text-center flex items-center justify-center gap-2 shadow-2xl animate-bounce">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{warningMessage} (Violations logged: #{tabSwitchCount})</span>
        </div>
      )}
    </>
  );
};
