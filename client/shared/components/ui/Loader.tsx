import React from 'react';

export interface LoaderProps {
  variant?: 'spinner' | 'skeleton' | 'dots';
  size?: 'sm' | 'md' | 'lg';
}

export const Loader: React.FC<LoaderProps> = ({ variant = 'spinner', size = 'md' }) => {
  return <div className={`loader loader-${variant} loader-${size}`}>Loading...</div>;
};
