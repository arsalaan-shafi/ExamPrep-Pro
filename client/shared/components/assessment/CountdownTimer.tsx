import React from 'react';
import { formatTime } from '../../utils/formatTime';

export interface CountdownTimerProps {
  seconds: number;
  onExpire?: () => void;
  label?: string;
  variant?: 'header' | 'large';
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ seconds, label, variant = 'header' }) => {
  return (
    <div className={`countdown-timer timer-${variant}`}>
      {label && <span className="timer-label">{label}</span>}
      <span className="timer-value">{formatTime(seconds)}</span>
    </div>
  );
};
