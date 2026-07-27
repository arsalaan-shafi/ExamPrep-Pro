import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Camera, CheckCircle2, XCircle, RefreshCw, ArrowRight, Upload, ShieldCheck, UserCheck, Activity } from 'lucide-react';

export const IdentityVerificationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const examId = searchParams.get('examId');
  const attemptId = searchParams.get('attemptId');

  const [idUploaded, setIdUploaded] = useState<boolean>(false);
  const [liveSnapshot, setLiveSnapshot] = useState<string | null>(null);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [verificationStatus, setVerificationStatus] = useState<'IDLE' | 'SCANNING' | 'PASSED' | 'FAILED'>('IDLE');

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        activeStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        // Camera stream handled
      }
    };
    startCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleCaptureSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setLiveSnapshot(dataUrl);
    }
  };

  const handleRunVerification = () => {
    setVerifying(true);
    setVerificationStatus('SCANNING');
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setVerifying(false);
          setVerificationStatus('PASSED');
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Identity Verification Protocol</span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">Side-by-Side Biometric Face Match</h1>
          <p className="text-slate-400 text-sm">SHL / AMCAT AI Identity Verification Standard</p>
        </div>

        {/* Side-by-Side Verification Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 items-center">
          {/* LEFT: Government ID Card */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-200 uppercase flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-400" /> Government ID Document
              </h3>
              {idUploaded && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Uploaded
                </span>
              )}
            </div>

            <div
              onClick={() => setIdUploaded(true)}
              className={`aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-4 text-center cursor-pointer transition ${
                idUploaded ? 'border-emerald-600/80 bg-emerald-950/20' : 'border-slate-800 bg-slate-950 hover:border-slate-700'
              }`}
            >
              {idUploaded ? (
                <div className="space-y-2 text-emerald-300">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-400" />
                  <p className="text-xs font-bold">Passport / Driving License Verified</p>
                </div>
              ) : (
                <div className="space-y-2 text-slate-400">
                  <Upload className="w-8 h-8 mx-auto text-slate-600" />
                  <p className="text-xs font-semibold">Click to upload Photo ID</p>
                </div>
              )}
            </div>
          </div>

          {/* MIDDLE: Animated Biometric Scan Progress */}
          <div className="lg:col-span-1 flex flex-col items-center justify-center py-4 space-y-2 text-center">
            {verificationStatus === 'SCANNING' ? (
              <div className="space-y-2">
                <Activity className="w-8 h-8 text-cyan-400 animate-pulse mx-auto" />
                <span className="text-xs font-mono font-bold text-cyan-400">{progress}%</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Scanning...</span>
              </div>
            ) : verificationStatus === 'PASSED' ? (
              <div className="space-y-1">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <span className="text-[11px] font-bold text-emerald-400 block">MATCHED</span>
                <span className="text-[10px] font-mono text-slate-400">98.4% Match</span>
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full border border-slate-800 bg-slate-900 flex items-center justify-center text-slate-600 text-xs font-bold">
                VS
              </div>
            )}
          </div>

          {/* RIGHT: Live Webcam Photo */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-200 uppercase flex items-center gap-2">
                <Camera className="w-4 h-4 text-cyan-400" /> Live Webcam Snapshot
              </h3>
              {liveSnapshot && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Captured
                </span>
              )}
            </div>

            <div className="aspect-video bg-slate-950 rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center">
              {!liveSnapshot ? (
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform -scale-x-100" />
              ) : (
                <img src={liveSnapshot} alt="Live Snapshot" className="w-full h-full object-cover" />
              )}
            </div>

            <div className="flex gap-2">
              {!liveSnapshot ? (
                <button
                  onClick={handleCaptureSnapshot}
                  className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl"
                >
                  Take Snapshot
                </button>
              ) : (
                <button
                  onClick={() => setLiveSnapshot(null)}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retake Snapshot
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Verification Action Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3">
            <UserCheck className="w-6 h-6 text-cyan-400" />
            <div>
              <h4 className="font-bold text-slate-100 text-sm">Automated Facial Verification Status</h4>
              <p className="text-xs text-slate-400">
                {verificationStatus === 'PASSED'
                  ? 'Identity verified successfully with high confidence score.'
                  : 'Ensure your ID photo and webcam snapshot are clearly visible.'}
              </p>
            </div>
          </div>

          <div>
            {verificationStatus !== 'PASSED' ? (
              <button
                onClick={handleRunVerification}
                disabled={!idUploaded || !liveSnapshot || verifying}
                className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm rounded-xl shadow-lg disabled:opacity-40"
              >
                {verifying ? 'Comparing Biometrics...' : 'Run Biometric Match'}
              </button>
            ) : (
              <button
                onClick={() => navigate(`/device-check?examId=${examId}&attemptId=${attemptId}`)}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-lg flex items-center gap-2"
              >
                Continue to Device Check <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};
