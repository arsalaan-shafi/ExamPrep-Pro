import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, LogOut, User } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-cyan-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-900/40">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg text-slate-100 tracking-tight">ExamPrep Pro</span>
            <span className="ml-2 text-xs font-semibold px-2 py-0.5 bg-slate-800 text-cyan-400 rounded-full border border-slate-700">
              Candidate Portal
            </span>
          </div>
        </div>

        {user && (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700">
              <User className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium text-slate-200">{user.name}</span>
            </div>
            <button
              onClick={logout}
              className="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-slate-800 transition"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
