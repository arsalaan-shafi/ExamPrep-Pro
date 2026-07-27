import React from 'react';

export interface AssessmentSidebarProps {
  children: React.ReactNode;
}

export const AssessmentSidebar: React.FC<AssessmentSidebarProps> = ({ children }) => {
  return <aside className="assessment-sidebar">{children}</aside>;
};
