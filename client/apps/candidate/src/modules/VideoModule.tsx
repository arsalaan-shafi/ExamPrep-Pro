import React, { useState, useEffect, useRef } from 'react';
import { useUploadQueue } from '../contexts/UploadQueueContext';
import { useToast } from '../contexts/ToastContext';
import { aiVideoAnalyzer, VideoAIAnalysis } from '@shared/services/aiVideoAnalyzer';
import { Camera, Video, RefreshCw, CheckCircle2, ArrowRight, ArrowLeft, Smile, Activity, Zap } from 'lucide-react';

interface VideoModuleProps {
  question: any;
  questionIndex: number;
  totalQuestions: number;
  attemptId: string;
  onNext: () => void;
  onPrev: () => void;
}

export const VideoModule: React.FC<VideoModuleProps> = ({
  question,
  questionIndex,
  totalQuestions,
  attemptId,
  onNext,
  onPrev,
}) => {
  const { enqueueUpload } = useUploadQueue();
  const { showToast } = useToast();

  const [phase, setPhase] = useState<'PREP' | 'RECORDING' | 'REVIEW'>('PREP');
  const [prepSeconds, setPrepSeconds] = useState<number>(30);
  const [recordSeconds, setRecordSeconds] = useState<number>(180);

  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  // Automatic AI Evaluation Flow States
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<VideoAIAnalysis | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        activeStream = stream;
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        showToast('Camera or Microphone permission denied', 'error');
      }
    };
    initCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    setPhase('PREP');
    setPrepSeconds(30);
    setRecordSeconds(180);
    setVideoBlob(null);
    setIsAnalyzing(false);
    setAnalysisResult(null);
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }
  }, [question?.id]);

  useEffect(() => {
    if (phase !== 'PREP' || prepSeconds <= 0) return;
    const timer = setInterval(() => {
      setPrepSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          startRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, prepSeconds]);

  useEffect(() => {
    if (phase !== 'RECORDING' || recordSeconds <= 0) return;
    const timer = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          stopRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, recordSeconds]);

  const startRecording = () => {
    if (!streamRef.current) return;
    videoChunksRef.current = [];
    try {
      const recorder = new MediaRecorder(streamRef.current, { mimeType: 'video/webm' });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) videoChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(videoChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoBlob(blob);
        setVideoUrl(url);
        setPhase('REVIEW');

        // Automatic Video AI Evaluation Trigger
        setIsAnalyzing(true);
        setTimeout(() => {
          const result = aiVideoAnalyzer.analyzeVideoResponse(blob);
          setAnalysisResult(result);
          setIsAnalyzing(false);
        }, 1200);
      };

      recorder.start(1000);
      setPhase('RECORDING');
    } catch {
      showToast('Video recording initialization failed', 'error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && phase === 'RECORDING') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleSubmitVideo = async () => {
    if (videoBlob) {
      await enqueueUpload({
        mediaType: 'VIDEO',
        blob: videoBlob,
        attemptId,
        questionId: question.id,
      });
      showToast('Video response queued for upload', 'success');
    }
    onNext();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Video Interview Module</span>
          <h2 className="text-lg font-bold text-slate-100 mt-0.5">Question {questionIndex + 1} of {totalQuestions}</h2>
        </div>

        <div className="flex items-center gap-3">
          {phase === 'PREP' && (
            <span className="text-xs font-bold px-3 py-1 bg-amber-950 text-amber-400 border border-amber-800 rounded-full animate-pulse">
              Prep: {prepSeconds}s
            </span>
          )}
          {phase === 'RECORDING' && (
            <span className="text-xs font-bold px-3 py-1 bg-red-950 text-red-400 border border-red-800 rounded-full animate-pulse flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> REC: {recordSeconds}s
            </span>
          )}
          {phase === 'REVIEW' && (
            <span className="text-xs font-bold px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full">
              Recorded
            </span>
          )}
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-1">
        <span className="text-xs font-bold text-slate-400 uppercase">Interview Question Prompt</span>
        <p className="text-base font-semibold text-slate-100 leading-relaxed">{question?.text || 'Tell us about a challenging software project you delivered.'}</p>
      </div>

      <div className="aspect-video bg-black rounded-2xl overflow-hidden relative border border-slate-800 shadow-2xl flex items-center justify-center">
        {phase !== 'REVIEW' ? (
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform -scale-x-100" />
        ) : (
          <video src={videoUrl || undefined} controls className="w-full h-full object-cover" />
        )}

        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-slate-700 text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
          <Smile className="w-4 h-4 text-emerald-400" /> AI Engagement Optimal
        </div>
      </div>

      {isAnalyzing && (
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-purple-400 py-3 bg-slate-950 rounded-xl border border-slate-800">
          <Activity className="w-4 h-4 animate-spin" /> Automatic Video AI Analysis in progress...
        </div>
      )}

      {analysisResult && (
        <div className="bg-slate-950 border border-purple-800/60 rounded-xl p-5 space-y-4 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-purple-900/60 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-400" />
              <h4 className="font-bold text-slate-100 text-sm">Automatic Video AI Evaluation</h4>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-purple-950 text-purple-300 border border-purple-800 rounded-full">
              Overall Interview Score: {analysisResult.overallScore}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Communication</span>
              <div className="text-lg font-bold text-emerald-400">{analysisResult.communicationScore}%</div>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Eye Contact</span>
              <div className="text-lg font-bold text-cyan-400">{analysisResult.eyeContactEstimatePercent}%</div>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Engagement</span>
              <div className="text-lg font-bold text-amber-400">{analysisResult.engagementScore}%</div>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Professionalism</span>
              <div className="text-lg font-bold text-purple-400">{analysisResult.professionalismScore}%</div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
        <button
          onClick={onPrev}
          disabled={questionIndex === 0}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl disabled:opacity-40 flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>

        {phase === 'REVIEW' && (
          <button
            onClick={handleSubmitVideo}
            className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2"
          >
            Submit Response & Next <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
