import React from 'react';

export interface ConsentPageProps {
  onAgree: () => void;
}

export const ConsentPage: React.FC<ConsentPageProps> = ({ onAgree }) => {
  return (
    <div className="consent-page">
      <h2>Module Consent</h2>
      <button onClick={onAgree}>I Agree</button>
    </div>
  );
};
