export interface LocalAttemptRecord {
  id: string;
  examTitle: string;
  date: string;
  durationMinutes: number;
  overallScore: number;
  moduleScores: {
    video: number;
    spoken: number;
    sjt: number;
    numerical: number;
  };
  competencies: {
    communication: number;
    problemSolving: number;
    customerFocus: number;
    learningAbility: number;
  };
  integrityScore: number;
  violationCount: number;
}

const HISTORY_STORAGE_KEY = 'examprep_attempt_history';

export const attemptHistoryService = {
  getHistory: (): LocalAttemptRecord[] => {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  saveAttempt: (record: Omit<LocalAttemptRecord, 'id' | 'date'>) => {
    const history = attemptHistoryService.getHistory();
    const newRecord: LocalAttemptRecord = {
      ...record,
      id: `attempt-hist-${Date.now()}`,
      date: new Date().toISOString(),
    };
    history.unshift(newRecord);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    return newRecord;
  },
};
