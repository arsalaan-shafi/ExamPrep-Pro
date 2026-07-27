import React from 'react';

export interface WaveformVisualizerProps {
  analyserNode?: AnalyserNode | null;
  isRecording?: boolean;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = () => {
  return (
    <div className="waveform-visualizer">
      <canvas width={300} height={80} />
    </div>
  );
};
