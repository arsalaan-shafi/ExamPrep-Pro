import React, { useState, useEffect, useRef } from 'react';
import { useUploadQueue } from '../contexts/UploadQueueContext';
import { useToast } from '../contexts/ToastContext';
import { aiSpokenAnalyzer, SpokenAIAnalysis } from '@shared/services/aiSpokenAnalyzer';
import { Volume2, Mic, CheckCircle2, ArrowRight, ArrowLeft, Cpu, Activity, Zap } from 'lucide-react';

interface SpokenModuleProps {
  question: any;
  questionIndex: number;
  totalQuestions: number;
  attemptId: string;
  onNext: () => void;
  onPrev: () => void;
}

export const SpokenModule: React.FC<SpokenModuleProps> = ({
  question,
  questionIndex,
  totalQuestions,
  attemptId,
  onNext,
  onPrev,
}) => {
  const { enqueueUpload } = useUploadQueue();
  const { showToast } = useToast();

  const sectionType = question?.spokenType || 'READ_ALOUD';

  const [audioPlayed, setAudioPlayed] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  // Automatic AI Analysis Flow States
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<SpokenAIAnalysis | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setAudioUrl(null);
    setAudioBlob(null);
    setIsRecording(false);
    setAudioPlayed(false);
    setIsAnalyzing(false);
    setAnalysisResult(null);
  }, [question?.id]);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setAudioBlob(blob);
        stream.getTracks().forEach((t) => t.stop());

        // Automatic AI Analysis Trigger
        setIsAnalyzing(true);
        setTimeout(() => {
          const result = aiSpokenAnalyzer.analyzeSpokenResponse(blob);
          setAnalysisResult(result);
          setIsAnalyzing(false);
        }, 1000);
      };

      recorder.start(500);
      setIsRecording(true);
    } catch {
      showToast('Microphone access denied', 'error');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmitSpoken = async () => {
    if (audioBlob) {
      await enqueueUpload({
        mediaType: 'SPOKEN',
        blob: audioBlob,
        attemptId,
        questionId: question.id,
      });
      showToast('Spoken audio queued for upload', 'success');
    }
    onNext();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
            Spoken Assessment • Section {sectionType}
          </span>
          <h2 className="text-lg font-bold text-slate-100 mt-0.5">
            {sectionType === 'READ_ALOUD' && 'Section A: Read & Speak'}
            {sectionType === 'REPEAT' && 'Section B: Listen & Repeat'}
            {sectionType === 'FREE_SPEECH' && 'Section C: Free Speech'}
            {sectionType === 'LISTENING' && 'Section D: Listening Comprehension'}
          </h2>
        </div>

        <span className="text-xs font-mono font-semibold px-3 py-1 bg-slate-950 text-slate-300 rounded-full border border-slate-800">
          Question {questionIndex + 1} of {totalQuestions}
        </span>
      </div>

      {sectionType === 'READ_ALOUD' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase">Read aloud clearly:</span>
          <p className="text-lg font-semibold text-slate-100 leading-relaxed italic">
            "{question?.prompt || 'Effective communication requires active listening and clarity of thought.'}"
          </p>
        </div>
      )}

      {sectionType === 'REPEAT' && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-4 text-center">
          <span className="text-xs font-bold text-slate-400 uppercase">Listen to prompt sentence (Plays ONCE only):</span>
          <button
            onClick={() => setAudioPlayed(true)}
            disabled={audioPlayed}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 mx-auto"
          >
            <Volume2 className="w-5 h-5" />
            {audioPlayed ? 'Audio Playback Finished (Locked)' : 'Play Prompt Sentence'}
          </button>
        </div>
      )}

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-4 text-center">
        {!audioUrl ? (
          <div className="space-y-4">
            {isRecording && (
              <div className="flex items-center justify-center gap-1.5 h-10">
                {[...Array(12)].map((_, i) => (
                  <span key={i} className="w-1.5 bg-cyan-500 rounded-full animate-bounce h-6" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              {!isRecording ? (
                <button
                  onClick={handleStartRecording}
                  className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                >
                  <Mic className="w-4 h-4" /> Start Audio Recording
                </button>
              ) : (
                <button
                  onClick={handleStopRecording}
                  className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                >
                  Stop Recording
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <span className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Audio Recording Captured
            </span>
            <audio src={audioUrl} controls className="mx-auto w-full max-w-md" />

            {isAnalyzing && (
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-purple-400 py-2">
                <Activity className="w-4 h-4 animate-spin" /> Automatic AI Speech Analysis in progress...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Automatic AI Analysis Results Card */}
      {analysisResult && (
        <div className="bg-slate-950 border border-purple-800/60 rounded-xl p-5 space-y-4 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-purple-900/60 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-400" />
              <h4 className="font-bold text-slate-100 text-sm">Automatic Speech AI Evaluation</h4>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-purple-950 text-purple-300 border border-purple-800 rounded-full">
              Overall Score: {analysisResult.overallScore}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Pronunciation</span>
              <div className="text-lg font-bold text-emerald-400">{analysisResult.pronunciationScore}%</div>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Fluency</span>
              <div className="text-lg font-bold text-cyan-400">{analysisResult.fluencyScore}%</div>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Speaking Pace</span>
              <div className="text-lg font-bold text-amber-400">{analysisResult.speakingPaceWpm} WPM</div>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Confidence</span>
              <div className="text-lg font-bold text-purple-400">{analysisResult.confidenceScore}%</div>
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

        <button
          onClick={handleSubmitSpoken}
          className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2"
        >
          Next Question <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
