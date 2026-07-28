import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Keyboard, Clock, ArrowRight, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import { attemptApi, TypingPromptData, TypingAttemptState } from '../api/attemptApi';

interface TypingModuleProps {
  attemptId: string;
  onNext: () => void;
}

export const TypingModule: React.FC<TypingModuleProps> = ({ attemptId, onNext }) => {
  const [prompt, setPrompt] = useState<TypingPromptData | null>(null);
  const [typingAttempt, setTypingAttempt] = useState<TypingAttemptState | null>(null);
  const [typedText, setTypedText] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [autosaveStatus, setAutosaveStatus] = useState<string>('Ready');

  const startTimeRef = useRef<number | null>(null);
  const lastSavedTextRef = useRef<string>('');

  // Start typing session & fetch prompt from backend
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    attemptApi
      .startTyping(attemptId)
      .then((res) => {
        if (isMounted && res.data) {
          setPrompt(res.data.prompt);
          setTypingAttempt(res.data.typingAttempt);

          const initialText = res.data.typingAttempt.draftText || res.data.typingAttempt.typedText || '';
          setTypedText(initialText);
          lastSavedTextRef.current = initialText;

          if (res.data.typingAttempt.isCompleted) {
            setIsCompleted(true);
          }

          if (res.data.typingAttempt.startTime) {
            startTimeRef.current = new Date(res.data.typingAttempt.startTime).getTime();
          } else {
            startTimeRef.current = Date.now();
          }
        }
      })
      .catch((err) => {
        if (isMounted) setError(err?.message || 'Failed to initialize typing prompt from server');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [attemptId]);

  // Elapsed Time Ticker
  useEffect(() => {
    if (!startTimeRef.current || isCompleted) return;
    const timer = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current!) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [isCompleted]);

  // Autosave draft every 10 seconds
  const performAutosave = useCallback(async () => {
    if (!prompt || isCompleted || typedText === lastSavedTextRef.current) return;

    setAutosaveStatus('Autosaving draft...');
    try {
      await attemptApi.autosaveTypingDraft(attemptId, prompt.id, typedText);
      lastSavedTextRef.current = typedText;
      setAutosaveStatus('Draft saved');
    } catch {
      setAutosaveStatus('Autosave offline');
    }
  }, [attemptId, prompt, isCompleted, typedText]);

  useEffect(() => {
    if (isCompleted || !prompt) return;
    const autosaveInterval = setInterval(performAutosave, 10000);
    return () => clearInterval(autosaveInterval);
  }, [performAutosave, isCompleted, prompt]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isCompleted) return;
    if (!startTimeRef.current) startTimeRef.current = Date.now();
    setTypedText(e.target.value);
  };

  // Live basic speed computation
  const words = typedText.trim() ? typedText.trim().split(/\s+/) : [];
  const totalWords = words.length;
  const charCount = typedText.length;
  const minutes = Math.max(elapsedSeconds / 60, 0.05);
  const liveWpm = Math.round((charCount / 5) / minutes);
  const liveCpm = Math.round(charCount / minutes);

  // Live accuracy computation against prompt text
  let liveAccuracy = 100;
  if (prompt && totalWords > 0) {
    const promptWords = prompt.text.trim().split(/\s+/);
    let correct = 0;
    words.forEach((w, idx) => {
      if (promptWords[idx] && promptWords[idx].toLowerCase() === w.toLowerCase()) {
        correct++;
      }
    });
    liveAccuracy = Math.min(100, Math.round((correct / totalWords) * 100));
  }

  const handleSubmitTyping = async () => {
    if (!prompt || isCompleted) return;

    setIsLoading(true);
    try {
      const res = await attemptApi.finishTyping(attemptId, prompt.id, typedText);
      if (res.data) {
        setTypingAttempt(res.data);
        setIsCompleted(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit typing assessment');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !prompt) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-xs font-semibold">Initializing Backend Typing Engine & Prompt...</p>
      </div>
    );
  }

  if (error || !prompt) {
    return (
      <div className="bg-slate-900 border border-red-900/50 rounded-2xl p-6 text-center space-y-3">
        <p className="text-red-400 text-sm font-semibold">{error || 'Typing prompt unavailable'}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-slate-800 text-slate-200 text-xs rounded-lg border border-slate-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const activeWpm = isCompleted && typingAttempt ? typingAttempt.wpm : liveWpm;
  const activeCpm = isCompleted && typingAttempt ? typingAttempt.cpm : liveCpm;
  const activeAccuracy = isCompleted && typingAttempt ? typingAttempt.accuracy : liveAccuracy;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
            <Keyboard className="w-4 h-4" /> Typing & Written Assessment Module
          </span>
          <h2 className="text-lg font-bold text-slate-100 mt-0.5">{prompt.title}</h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
            Category: {prompt.category}
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 bg-cyan-950 text-cyan-300 rounded-full border border-cyan-800 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {Math.floor(elapsedSeconds / 60)}m {elapsedSeconds % 60}s elapsed
          </span>
        </div>
      </div>

      {/* Target Prompt Box */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Target Writing Prompt</span>
        <p className="text-sm font-medium text-slate-200 leading-relaxed font-mono select-none">{prompt.text}</p>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-center">
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Speed (WPM)</span>
          <div className="text-xl font-bold text-cyan-400">{activeWpm}</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">CPM</span>
          <div className="text-xl font-bold text-cyan-300">{activeCpm}</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Accuracy</span>
          <div className="text-xl font-bold text-emerald-400">{activeAccuracy}%</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Words</span>
          <div className="text-xl font-bold text-slate-200">{isCompleted && typingAttempt ? typingAttempt.totalWords : totalWords}</div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Vocabulary</span>
          <div className="text-sm font-bold text-amber-400 mt-1">
            {typingAttempt?.vocabularyRichness !== null && typingAttempt?.vocabularyRichness !== undefined
              ? `${typingAttempt.vocabularyRichness}%`
              : 'Pending Analysis'}
          </div>
        </div>
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Grammar Score</span>
          <div className="text-sm font-bold text-purple-400 mt-1">
            {typingAttempt?.grammarScore !== null && typingAttempt?.grammarScore !== undefined
              ? `${typingAttempt.grammarScore}%`
              : 'Pending Analysis'}
          </div>
        </div>
      </div>

      {/* Text Editor Area */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
          <span>Candidate Response Editor</span>
          <div className="flex items-center gap-3">
            <span className="text-cyan-400 text-[11px] font-mono">{autosaveStatus}</span>
            <span className="text-slate-500 font-mono text-[11px]">{typedText.length} chars</span>
          </div>
        </div>
        <textarea
          value={typedText}
          onChange={handleTextChange}
          disabled={isCompleted}
          placeholder="Start typing the prompt text above. Autosave syncs your draft every 10 seconds..."
          rows={6}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none transition"
        />
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
        <span className="text-xs text-slate-400 flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-cyan-400" /> Server-authoritative WPM & 10s autosave active
        </span>

        {!isCompleted ? (
          <button
            onClick={handleSubmitTyping}
            disabled={typedText.trim().length === 0}
            className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2 transition"
          >
            Complete Typing Assessment
          </button>
        ) : (
          <button
            onClick={onNext}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg flex items-center gap-2 transition"
          >
            Continue to Next Module <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
