import React from 'react';

export interface InstructionsPageProps {
  onBegin: () => void;
}

export const InstructionsPage: React.FC<InstructionsPageProps> = ({ onBegin }) => {
  return (
    <div className="instructions-page">
      <h2>Module Instructions</h2>
      <button onClick={onBegin}>Begin</button>
    </div>
  );
};
