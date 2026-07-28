import React, { useEffect, useState } from 'react';
import { adminTypingApi, TypingPromptAdmin } from '../api/adminTypingApi';
import { Keyboard, Plus, Trash2 } from 'lucide-react';

export const AdminTypingPromptsPage: React.FC = () => {
  const [prompts, setPrompts] = useState<TypingPromptAdmin[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('Technology');
  const [timeLimit, setTimeLimit] = useState<number>(600);
  const [text, setText] = useState<string>('');

  const loadPrompts = async () => {
    setIsLoading(true);
    try {
      const res = await adminTypingApi.getPrompts();
      setPrompts(res.data || []);
    } catch {
      // transient error handling
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPrompts();
  }, []);

  const handleCreatePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminTypingApi.createPrompt({
        title,
        category,
        timeLimit,
        text,
        isPublished: true,
      });
      setShowCreateModal(false);
      setTitle('');
      setText('');
      loadPrompts();
    } catch {
      // error handled
    }
  };

  const handleDeletePrompt = async (id: string) => {
    if (confirm('Delete this typing prompt?')) {
      await adminTypingApi.deletePrompt(id);
      loadPrompts();
    }
  };

  return (
    <div className="p-6 space-y-6 text-slate-100 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2 text-cyan-400">
            <Keyboard className="w-5 h-5" /> Typing Prompts Management
          </h1>
          <p className="text-xs text-slate-400">Manage database typing target texts and time limits</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl shadow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Prompt
        </button>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-slate-400 text-xs font-semibold">Loading Typing Prompts...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prompts.map((p) => (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-lg">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-100">{p.title}</h3>
                  <span className="text-[11px] text-cyan-400 font-semibold">{p.category} | {Math.floor(p.timeLimit / 60)}m time limit</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${p.isPublished ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}>
                    {p.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <button onClick={() => handleDeletePrompt(p.id)} className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-300 font-mono line-clamp-3 leading-relaxed bg-slate-950 p-2.5 rounded-lg border border-slate-800">{p.text}</p>
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>Total Words: {p.text.split(/\s+/).length}</span>
                <span className="font-mono text-[10px]">{p.id}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleCreatePrompt} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full space-y-4">
            <h2 className="text-base font-bold text-slate-100">Add New Typing Prompt</h2>
            <div>
              <label className="text-xs font-semibold text-slate-400">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 mt-1"
                placeholder="Prompt title"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-400">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400">Time Limit (Seconds)</label>
                <input
                  type="number"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400">Target Text</label>
              <textarea
                required
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 font-mono mt-1"
                placeholder="Target prompt text for candidate typing assessment..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-cyan-600 text-white font-semibold text-xs rounded-lg shadow"
              >
                Create Prompt
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
