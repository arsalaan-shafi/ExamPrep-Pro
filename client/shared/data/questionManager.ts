import numericalQuestions from './questions/numerical.json';
import sjtQuestions from './questions/sjt.json';
import spokenQuestions from './questions/spoken.json';
import videoQuestions from './questions/video.json';
import mockBlueprints from './mock-tests/blueprints.json';

export interface BaseQuestion {
  id: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  module: 'NUMERICAL' | 'SJT' | 'SPOKEN' | 'VIDEO';
  category: string;
  competencyTags: string[];
}

export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const questionManager = {
  getAllMockTests: () => mockBlueprints,

  getQuestionsByModule: (module: string) => {
    switch (module.toUpperCase()) {
      case 'NUMERICAL':
        return numericalQuestions;
      case 'SJT':
        return sjtQuestions;
      case 'SPOKEN':
        return spokenQuestions;
      case 'VIDEO':
        return videoQuestions;
      default:
        return [];
    }
  },

  getRandomizedQuestions: (module: string, count?: number) => {
    const questions = questionManager.getQuestionsByModule(module);
    const shuffledQuestions = shuffleArray(questions);
    const selected = count ? shuffledQuestions.slice(0, count) : shuffledQuestions;

    return selected.map((q: any) => {
      if (q.options && Array.isArray(q.options)) {
        return {
          ...q,
          options: shuffleArray(q.options),
        };
      }
      return q;
    });
  },
};
