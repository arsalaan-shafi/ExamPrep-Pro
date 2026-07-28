import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, Users, Clock, ShieldCheck, BookOpen, Keyboard } from 'lucide-react';

export const AdminSidebar: React.FC = () => {
  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/exams', label: 'Exam Builder', icon: FileText },
    { to: '/passages', label: 'Reading Passages', icon: BookOpen },
    { to: '/typing-prompts', label: 'Typing Prompts', icon: Keyboard },
    { to: '/users', label: 'User Management', icon: Users },
    { to: '/attempts', label: 'Candidate Attempts', icon: Clock },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-100 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
        <div className="w-9 h-9 bg-cyan-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-900/50">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="font-bold text-base text-slate-100 tracking-tight">ExamPrep Pro</span>
          <span className="block text-xs font-semibold text-cyan-400">Admin Control Portal</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-700/50 shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
        Enterprise Admin Console v1.0
      </div>
    </aside>
  );
};
