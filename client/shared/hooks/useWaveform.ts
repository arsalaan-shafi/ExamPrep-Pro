import { useState } from 'react';

export function useWaveform() {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  return { analyser, setAnalyser };
}
