import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAttemptApi, AdminAttemptItem } from '../api/adminAttemptApi';
import { AdminLayout } from '../components/AdminLayout';
import { Clock, Search, Eye } from 'lucide-react';

export const AdminAttemptListPage: React.FC = () => {
  const navigate = useNavigate();

  const [attempts, setAttempts] = useState<AdminAttemptItem[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAttempts = async () => {
      setIsLoading(true);
      try {
        const res = await adminAttemptApi.getAttempts();
        setAttempts(res.data);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttempts();
  }, []);

  const filteredAttempts = attempts.filter(
    (a) =>
      a.user.name.toLowerCase().includes(search.toLowerCase()) ||
      a.user.email.toLowerCase().includes(search.toLowerCase()) ||
      a.exam.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Candidate Attempt Audits</h1>
          <p className="text-slate-400 text-sm mt-1">Review candidate assessment progress, response records, and media recordings</p>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search candidate attempts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none"
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {isLoading ? (
            <div className="h-48 bg-slate-950 animate-pulse" />
          ) : (
            <table className="w-full text-left text-sm text-slate-200">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400 bg-slate-950/60">
                  <th className="p-4">Candidate</th>
                  <th className="p-4">Assessment Title</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Started At</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttempts.map((att) => (
                  <tr key={att.id} className="border-b border-slate-800/50 hover:bg-slate-850">
                    <td className="p-4">
                      <h4 className="font-bold text-slate-100">{att.user.name}</h4>
                      <p className="text-xs text-slate-400 font-mono">{att.user.email}</p>
                    </td>
                    <td className="p-4 font-medium text-slate-300">{att.exam.title}</td>
                    <td className="p-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                          att.status === 'COMPLETED'
                            ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                            : 'bg-amber-950 text-amber-400 border-amber-800'
                        }`}
                      >
                        {att.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-400 font-mono">
                      {att.startedAt ? new Date(att.startedAt).toLocaleString() : 'Not Started'}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => navigate(`/attempts/${att.id}`)}
                        className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold rounded-lg border border-slate-700 inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect Attempt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
