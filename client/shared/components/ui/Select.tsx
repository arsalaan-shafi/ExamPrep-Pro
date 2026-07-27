import React from 'react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, helperText, errorText, options, className = '', ...props }) => {
  return (
    <div className="select-container">
      {label && <label>{label}</label>}
      <select className={`select ${errorText ? 'select-error' : ''} ${className}`} {...props}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {errorText ? <span className="error-text">{errorText}</span> : helperText ? <span className="helper-text">{helperText}</span> : null}
    </div>
  );
};
