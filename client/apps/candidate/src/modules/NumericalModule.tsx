import React, { useState, useEffect } from 'react';
import { NumQuestionItem } from '../api/questionApi';
import { responseApi } from '../api/responseApi';
import { CheckCircle2, AlertCircle, Table } from 'lucide-react';

interface NumericalModuleProps {
  question: NumQuestionItem;
  questionIndex: number;
  totalQuestions: number;
  attemptId: string;
  savedResponse?: { selectedOptionId?: string };
  onNext: () => void;
  onPrev: () => void;
}

export const NumericalModule: React.FC<NumericalModuleProps> = ({
  question,
  questionIndex,
  totalQuestions,
  attemptId,
  savedResponse,
  onNext,
  onPrev,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(savedResponse?.selectedOptionId || null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOptionId(savedResponse?.selectedOptionId || null);
    setSaveSuccess(false);
    setError(null);
  }, [question, savedResponse]);

  const handleSelectOption = async (optionId: string) => {
    setSelectedOptionId(optionId);
    setSaveSuccess(false);
    setError(null);

    setIsSaving(true);
    try {
      await responseApi.saveNumerical({
        attemptId,
        questionId: question.id,
        selectedOptionId: optionId,
      });
      setSaveSuccess(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to save response');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-white space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            Numerical Reasoning • Question {questionIndex + 1} of {totalQuestions}
          </span>
          {saveSuccess && (
            <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 px-3 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>
        <h2 className="text-lg font-bold text-slate-100">{question.text}</h2>
      </div>

      {error && (
        <div className="bg-red-950/60 border border-red-800/60 rounded-xl p-4 text-red-300 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Table Data Viewport if present */}
      {question.tableData && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-3">
            <Table className="w-4 h-4" /> Data Reference Table
          </div>
          <table className="w-full text-left text-sm text-slate-200 border-collapse">
            {question.tableData.headers && (
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60">
                  {question.tableData.headers.map((h: string, idx: number) => (
                    <th key={idx} className="p-3 font-semibold text-slate-300">{h}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {question.tableData.rows?.map((row: string[], rIdx: number) => (
                <tr key={rIdx} className="border-b border-slate-800/50 hover:bg-slate-850">
                  {row.map((cell: string, cIdx: number) => (
                    <td key={cIdx} className="p-3 font-mono">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Options List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {question.options.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => handleSelectOption(opt.id)}
              className={`p-4 rounded-xl border text-left transition flex items-center justify-between ${
                isSelected
                  ? 'bg-cyan-950/40 border-cyan-500 text-cyan-100 shadow-lg shadow-cyan-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
              }`}
            >
              <span className="text-sm font-medium">{opt.text}</span>
              <div
                className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                  isSelected ? 'border-cyan-400 bg-cyan-500' : 'border-slate-700'
                }`}
              >
                {isSelected && <span className="w-2 h-2 rounded-full bg-slate-950" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Control Footer */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4">
        <button
          onClick={onPrev}
          disabled={questionIndex === 0}
          className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white disabled:opacity-40"
        >
          Previous
        </button>

        <span className="text-xs text-slate-500 font-mono">
          {isSaving ? 'Autosaving answer...' : 'Click option to select'}
        </span>

        <button
          onClick={onNext}
          disabled={questionIndex === totalQuestions - 1}
          className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};
