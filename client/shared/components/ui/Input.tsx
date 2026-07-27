import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
}

export const Input: React.FC<InputProps> = ({ label, helperText, errorText, className = '', ...props }) => {
  return (
    <div className="input-container">
      {label && <label>{label}</label>}
      <input className={`input ${errorText ? 'input-error' : ''} ${className}`} {...props} />
      {errorText ? <span className="error-text">{errorText}</span> : helperText ? <span className="helper-text">{helperText}</span> : null}
    </div>
  );
};
