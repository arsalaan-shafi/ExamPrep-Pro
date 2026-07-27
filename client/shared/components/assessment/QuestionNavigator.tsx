import React from 'react';
import { NavigatorEntry } from '../../types/engine.types';

export interface QuestionNavigatorProps {
  navigatorState: NavigatorEntry[];
  currentIndex: number;
  onNavigate?: (index: number) => void;
}

export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  navigatorState,
  currentIndex,
  onNavigate,
}) => {
  return (
    <div className="question-navigator">
      {navigatorState.map((entry) => (
        <button
          key={entry.questionId}
          className={`nav-btn ${entry.index === currentIndex ? 'current' : ''} ${entry.isAnswered ? 'answered' : ''}`}
          onClick={() => onNavigate?.(entry.index)}
        >
          {entry.index + 1}
        </button>
      ))}
    </div>
  );
};
