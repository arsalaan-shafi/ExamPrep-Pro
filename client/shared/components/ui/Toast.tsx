import React from 'react';

export interface ToastProps {
  type?: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onDismiss?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ type = 'info', message, onDismiss }) => {
  return (
    <div className={`toast toast-${type}`}>
      <span>{message}</span>
      {onDismiss && <button onClick={onDismiss}>Dismiss</button>}
    </div>
  );
};
