import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminExamApi, AdminExamItem } from '../api/adminExamApi';
import { adminUserApi, AdminUserItem } from '../api/adminUserApi';
import { adminAttemptApi, AdminAttemptItem } from '../api/adminAttemptApi';
import { AdminLayout } from '../components/AdminLayout';
import { FileText, Users, Clock, CheckCircle2, AlertCircle, Plus, ArrowRight, Activity } from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const [exams, setExams] = useState<AdminExamItem[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [attempts, setAttempts] = useState<AdminAttemptItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [examRes, userRes, attemptRes] = await Promise.all([
          adminExamApi.getExams(),
          adminUserApi.getUsers(),
          adminAttemptApi.getAttempts(),
        ]);
        setExams(examRes.data);
        setUsers(userRes.data);
        setAttempts(attemptRes.data);
      } catch (err: any) {
        setError(err?.message || 'Failed to load dashboard metrics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalExams = exams.length;
  const publishedExams = exams.filter((e) => e.isPublished).length;
  const totalCandidates = users.filter((u) => u.role === 'CANDIDATE').length;
  const totalAttempts = attempts.length;
  const completedAttempts = attempts.filter((a) => a.status === 'COMPLETED').length;
  const inProgressAttempts = attempts.filter((a) => a.status === 'IN_PROGRESS').length;

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-100">Platform Analytics Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Real-time telemetry and management controls</p>
          </div>
          <button
            onClick={() => navigate('/exams')}
            className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm rounded-xl shadow-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create New Assessment
          </button>
        </div>

        {error && (
          <div className="bg-red-950/60 border border-red-800/60 rounded-xl p-4 text-red-300 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 shadow-xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <span>Total Assessments</span>
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-3xl font-bold text-slate-100">{totalExams}</div>
            <p className="text-xs text-slate-500">{publishedExams} Published & Active</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 shadow-xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <span>Registered Candidates</span>
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-3xl font-bold text-slate-100">{totalCandidates}</div>
            <p className="text-xs text-slate-500">{users.length} Total Platform Users</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 shadow-xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <span>Assessment Attempts</span>
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-3xl font-bold text-slate-100">{totalAttempts}</div>
            <p className="text-xs text-slate-500">
              {completedAttempts} Completed • {inProgressAttempts} In Progress
            </p>
          </div>
        </div>

        {/* Recent Attempts Activity Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" /> Recent Assessment Activity
            </h3>
            <button
              onClick={() => navigate('/attempts')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              View All Attempts <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="h-32 bg-slate-950 rounded-xl animate-pulse" />
          ) : attempts.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No attempt activity logged yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-200">
                <thead>
                  <tr className="border-b border-slate-800 text-xs uppercase text-slate-400 bg-slate-950/60">
                    <th className="p-3">Candidate</th>
                    <th className="p-3">Assessment</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.slice(0, 5).map((att) => (
                    <tr key={att.id} className="border-b border-slate-800/50 hover:bg-slate-850">
                      <td className="p-3 font-medium text-slate-100">{att.user.name} ({att.user.email})</td>
                      <td className="p-3 font-semibold text-slate-300">{att.exam.title}</td>
                      <td className="p-3">
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            att.status === 'COMPLETED'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-amber-950 text-amber-400 border border-amber-800'
                          }`}
                        >
                          {att.status}
                        </span>
                      </td>
                      <td className="p-3 text-xs text-slate-400 font-mono">
                        {new Date(att.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
