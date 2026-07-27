import React from 'react';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { LogOut, UserCheck } from 'lucide-react';

export const AdminHeader: React.FC = () => {
  const { adminUser, logout } = useAdminAuth();

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between text-slate-100 sticky top-0 z-30">
      <div className="flex items-center space-x-2">
        <span className="text-xs font-semibold px-2.5 py-1 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-full">
          Super Admin Mode
        </span>
      </div>

      {adminUser && (
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium text-slate-200">{adminUser.name}</span>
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
    </header>
  );
};
