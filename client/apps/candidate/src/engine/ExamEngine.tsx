import React from 'react';
import { useExamEngine } from './useExamEngine';
import { ConsentPage } from '../pages/exam/ConsentPage';
import { InstructionsPage } from '../pages/exam/InstructionsPage';
import { ModuleLoader } from './ModuleLoader';

export const ExamEngine: React.FC = () => {
  const engine = useExamEngine();
  const { phase } = engine.state;

  if (phase === 'CONSENT') {
    return <ConsentPage onAgree={engine.onConsent} />;
  }

  if (phase === 'INSTRUCTIONS') {
    return <InstructionsPage onBegin={engine.onBegin} />;
  }

  if (
    phase === 'PREPARING' ||
    phase === 'RECORDING' ||
    phase === 'UPLOADING' ||
    phase === 'DEVICE_CHECK'
  ) {
    const currentQuestion = engine.state.questions[engine.state.currentQuestionIndex];
    if (!currentQuestion) {
      return <div>No question available</div>;
    }

    return (
      <ModuleLoader
        sectionId={engine.state.sectionId}
        attemptId={engine.state.attemptId}
        sectionType={engine.state.sectionType}
        currentQuestion={currentQuestion}
        questionIndex={engine.state.currentQuestionIndex}
        totalQuestions={engine.state.questions.length}
        savedResponse={engine.state.savedResponses[currentQuestion.id]}
        navigatorState={engine.state.navigator}
        onAnswer={engine.onResponseSave}
        onNavigate={engine.onNavigate}
        onNext={engine.onNext}
        onPrevious={engine.onPrevious}
        onModuleComplete={engine.onModuleComplete}
      />
    );
  }

  return <div>Engine Phase: {phase}</div>;
};
