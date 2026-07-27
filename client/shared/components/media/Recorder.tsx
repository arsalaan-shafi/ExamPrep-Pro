import React from 'react';

export interface RecorderProps {
  state: 'idle' | 'preparing' | 'recording' | 'uploading' | 'done' | 'error';
  onStart?: () => void;
  onStop?: () => void;
}

export const Recorder: React.FC<RecorderProps> = ({ state, onStart, onStop }) => {
  return (
    <div className="recorder-controls">
      <span>Status: {state}</span>
      {state === 'idle' && <button onClick={onStart}>Start Recording</button>}
      {state === 'recording' && <button onClick={onStop}>Stop Recording</button>}
    </div>
  );
};
