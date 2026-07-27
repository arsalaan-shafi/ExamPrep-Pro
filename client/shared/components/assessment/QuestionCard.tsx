import React from 'react';

export interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  children: React.ReactNode;
  onPrevious?: () => void;
  onNext?: () => void;
  nextDisabled?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  questionNumber,
  totalQuestions,
  children,
  onPrevious,
  onNext,
  nextDisabled = false,
}) => {
  return (
    <div className="question-card">
      <div className="question-card-header">
        <span>Question {questionNumber} of {totalQuestions}</span>
      </div>
      <div className="question-card-body">{children}</div>
      <div className="question-card-footer">
        {onPrevious && <button onClick={onPrevious}>Previous</button>}
        {onNext && <button onClick={onNext} disabled={nextDisabled}>Next</button>}
      </div>
    </div>
  );
};
