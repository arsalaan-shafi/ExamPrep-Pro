import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../components/AdminLayout';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <AdminLayout>
      <div className="max-w-md mx-auto text-center space-y-6 py-16">
        <AlertCircle className="w-16 h-16 text-cyan-500 mx-auto" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white">404 - Page Not Found</h1>
          <p className="text-sm text-slate-400">The requested admin route does not exist.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 flex items-center gap-2 mx-auto"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Admin Dashboard
        </button>
      </div>
    </AdminLayout>
  );
};
