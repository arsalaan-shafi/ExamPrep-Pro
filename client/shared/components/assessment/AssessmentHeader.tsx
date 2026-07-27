import React from 'react';

export interface AssessmentHeaderProps {
  title: string;
  moduleName?: string;
  children?: React.ReactNode;
}

export const AssessmentHeader: React.FC<AssessmentHeaderProps> = ({ title, moduleName, children }) => {
  return (
    <header className="assessment-header">
      <div className="header-title">{title}</div>
      {moduleName && <div className="header-module">{moduleName}</div>}
      <div className="header-actions">{children}</div>
    </header>
  );
};
