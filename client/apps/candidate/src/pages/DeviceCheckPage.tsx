import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Camera, Mic, Wifi, CheckCircle2, AlertCircle, RefreshCw, ArrowRight, Shield } from 'lucide-react';

export const DeviceCheckPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const examId = searchParams.get('examId');
  const attemptId = searchParams.get('attemptId');

  const [cameraStatus, setCameraStatus] = useState<'CHECKING' | 'PASSED' | 'FAILED'>('CHECKING');
  const [micStatus, setMicStatus] = useState<'CHECKING' | 'PASSED' | 'FAILED'>('CHECKING');
  const [networkStatus, setNetworkStatus] = useState<'PASSED' | 'FAILED'>(navigator.onLine ? 'PASSED' : 'FAILED');

  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const runDiagnostic = async () => {
    setCameraStatus('CHECKING');
    setMicStatus('CHECKING');
    setErrorMsg(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true,
      });

      setMediaStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraStatus('PASSED');
      setMicStatus('PASSED');

      // Audio Level Analyzer
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const checkAudio = () => {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setAudioLevel(Math.min(100, Math.round(average * 2)));
        animationFrameRef.current = requestAnimationFrame(checkAudio);
      };
      checkAudio();
    } catch (err: any) {
      setCameraStatus('FAILED');
      setMicStatus('FAILED');
      setErrorMsg('Camera or microphone permission was denied. Please allow permissions in your browser address bar.');
    }
  };

  useEffect(() => {
    runDiagnostic();

    const handleOnline = () => setNetworkStatus('PASSED');
    const handleOffline = () => setNetworkStatus('FAILED');
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const isAllPassed = cameraStatus === 'PASSED' && micStatus === 'PASSED' && networkStatus === 'PASSED';

  const handleContinue = () => {
    navigate(`/instructions?examId=${examId}&attemptId=${attemptId}`);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Step 1 of 2</span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">Hardware & System Check</h1>
          <p className="text-slate-400 text-sm">Verify camera, microphone, and internet connectivity prior to starting.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Camera Viewport */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Camera className="w-4 h-4 text-cyan-400" /> Web Camera Preview
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  cameraStatus === 'PASSED'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-red-950 text-red-400 border border-red-800'
                }`}
              >
                {cameraStatus}
              </span>
            </div>

            <div className="bg-slate-950 rounded-xl overflow-hidden aspect-video relative flex items-center justify-center border border-slate-800">
              {cameraStatus === 'PASSED' ? (
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform -scale-x-100" />
              ) : (
                <div className="text-center p-4">
                  <Camera className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">Camera feed unavailable</p>
                </div>
              )}
            </div>
          </div>

          {/* Microphone & System Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">System Diagnostics</h3>

              {/* Mic Level */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-200 flex items-center gap-2">
                    <Mic className="w-4 h-4 text-cyan-400" /> Microphone Sensitivity
                  </span>
                  <span className="text-xs font-mono text-cyan-400">{audioLevel}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500 transition-all duration-75" style={{ width: `${audioLevel}%` }} />
                </div>
              </div>

              {/* Internet Check */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Wifi className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">Network Connection</h4>
                    <p className="text-xs text-slate-400">Stable broadband required</p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Online
                </span>
              </div>
            </div>

            {errorMsg && (
              <div className="bg-red-950/60 border border-red-800/60 rounded-xl p-3 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                onClick={runDiagnostic}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Re-test Devices
              </button>

              <button
                onClick={handleContinue}
                disabled={!isAllPassed}
                className="flex-1 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-semibold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2"
              >
                Continue to Instructions <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
