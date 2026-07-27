import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { examApi, CandidateExamItem } from '../api/examApi';
import { Layout } from '../components/Layout';
import { useToast } from '../contexts/ToastContext';
import { FileText, ArrowRight, CheckCircle2, Sparkles, BookOpen } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [exams, setExams] = useState<CandidateExamItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const res = await examApi.getExams();
        setExams(res.data);
      } catch (err: any) {
        showToast(err?.message || 'Failed to load assessment library', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [showToast]);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Candidate Control Portal</span>
            <h1 className="text-3xl font-bold text-slate-100 mt-1">SHL / AMCAT Practice Library</h1>
            <p className="text-slate-400 text-sm">Select an assessment blueprint to begin personal practice</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/coach')}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-semibold rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 flex items-center gap-1.5 transition"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" /> AI Practice Coach
            </button>
            <button
              onClick={() => navigate('/history')}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-semibold rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 flex items-center gap-1.5 transition"
            >
              <BookOpen className="w-4 h-4 text-emerald-400" /> Attempt History
            </button>
          </div>
        </div>

        {/* Assessment Blueprints Grid */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Available Practice Blueprints</h3>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-44 bg-slate-900 rounded-2xl animate-pulse" />
              <div className="h-44 bg-slate-900 rounded-2xl animate-pulse" />
            </div>
          ) : exams.length === 0 ? (
            <div className="p-12 text-center text-slate-500 bg-slate-900 rounded-2xl border border-slate-800">
              No published practice blueprints available.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-slate-700 transition shadow-xl group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">SHL Blueprint</span>
                    </div>
                    <h4 className="text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition">{exam.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{exam.description || 'SHL/AMCAT talent evaluation.'}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> Assessment Suite
                    </span>
                    <button
                      onClick={() => navigate(`/exams/${exam.id}`)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 flex items-center gap-1.5 transition"
                    >
                      Start <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
