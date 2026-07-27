import React, { useEffect, useState } from 'react';
import { attemptHistoryService, LocalAttemptRecord } from '@shared/services/attemptHistoryService';
import { Layout } from '../components/Layout';
import { Clock, ShieldCheck, Award, Calendar, ChevronRight } from 'lucide-react';

export const AttemptHistoryPage: React.FC = () => {
  const [history, setHistory] = useState<LocalAttemptRecord[]>([]);

  useEffect(() => {
    const records = attemptHistoryService.getHistory();
    if (records.length === 0) {
      const sample = attemptHistoryService.saveAttempt({
        examTitle: 'SHL General Ability Practice Assessment',
        durationMinutes: 45,
        overallScore: 89,
        moduleScores: { video: 90, spoken: 88, sjt: 86, numerical: 92 },
        competencies: { communication: 88, problemSolving: 92, customerFocus: 85, learningAbility: 90 },
        integrityScore: 100,
        violationCount: 0,
      });
      setHistory([sample]);
    } else {
      setHistory(records);
    }
  }, []);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Personal Attempt History</span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">Previous Assessment Attempts & Metrics</h1>
          <p className="text-slate-400 text-sm">Stored locally for performance comparison</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-sm text-slate-200">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400 bg-slate-950/60">
                <th className="p-4">Assessment Title</th>
                <th className="p-4">Date</th>
                <th className="p-4">Score</th>
                <th className="p-4">Integrity</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record) => (
                <tr key={record.id} className="border-b border-slate-800/50 hover:bg-slate-850">
                  <td className="p-4">
                    <h4 className="font-bold text-slate-100">{record.examTitle}</h4>
                    <span className="text-xs text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5" /> {record.durationMinutes} Mins
                    </span>
                  </td>
                  <td className="p-4 text-xs text-slate-400 font-mono">
                    {new Date(record.date).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-bold px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full">
                      {record.overallScore}% Overall
                    </span>
                  </td>
                  <td className="p-4 text-xs font-mono text-cyan-400">
                    {record.integrityScore}% Integrity ({record.violationCount} Violations)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};
