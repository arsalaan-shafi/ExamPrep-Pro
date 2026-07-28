import React, { useEffect, useState } from 'react';
import { adminPassageApi, ReadingPassageAdmin } from '../api/adminPassageApi';
import { BookOpen, Plus, Trash2, Edit, CheckCircle2, XCircle } from 'lucide-react';

export const AdminPassagesPage: React.FC = () => {
  const [passages, setPassages] = useState<ReadingPassageAdmin[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  // New passage form state
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('General');
  const [difficulty, setDifficulty] = useState<string>('Medium');
  const [estimatedReadingTime, setEstimatedReadingTime] = useState<number>(3);
  const [body, setBody] = useState<string>('');
  const [prompt1, setPrompt1] = useState<string>('');
  const [opt1, setOpt1] = useState<string>('');
  const [opt2, setOpt2] = useState<string>('');

  const loadPassages = async () => {
    setIsLoading(true);
    try {
      const res = await adminPassageApi.getPassages();
      setPassages(res.data || []);
    } catch {
      // transient error handling
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPassages();
  }, []);

  const handleCreatePassage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminPassageApi.createPassage({
        title,
        category,
        difficulty,
        estimatedReadingTime,
        body,
        isPublished: true,
        questions: prompt1
          ? [
              {
                questionType: 'factual',
                prompt: prompt1,
                options: [
                  { text: opt1 || 'Option A', isCorrect: true },
                  { text: opt2 || 'Option B', isCorrect: false },
                ],
              },
            ]
          : [],
      });
      setShowCreateModal(false);
      setTitle('');
      setBody('');
      setPrompt1('');
      loadPassages();
    } catch {
      // error handled
    }
  };

  const handleDeletePassage = async (id: string) => {
    if (confirm('Delete this reading passage?')) {
      await adminPassageApi.deletePassage(id);
      loadPassages();
    }
  };

  return (
    <div className="p-6 space-y-6 text-slate-100 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2 text-cyan-400">
            <BookOpen className="w-5 h-5" /> Reading Passages Management
          </h1>
          <p className="text-xs text-slate-400">Manage database passages, comprehension questions, and answers</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl shadow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Passage
        </button>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-slate-400 text-xs font-semibold">Loading Reading Passages...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {passages.map((p) => (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-lg">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-100">{p.title}</h3>
                  <span className="text-[11px] text-cyan-400 font-semibold">{p.category} | {p.difficulty} | {p.estimatedReadingTime}m read</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${p.isPublished ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}>
                    {p.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <button onClick={() => handleDeletePassage(p.id)} className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-300 line-clamp-3 font-sans leading-relaxed">{p.body}</p>
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>Questions: {p.questions?.length || 0}</span>
                <span className="font-mono text-[10px]">{p.id}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleCreatePassage} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full space-y-4">
            <h2 className="text-base font-bold text-slate-100">Add New Reading Passage</h2>
            <div>
              <label className="text-xs font-semibold text-slate-400">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 mt-1"
                placeholder="Passage title"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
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
                <label className="text-xs font-semibold text-slate-400">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 mt-1"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400">Est Time (m)</label>
                <input
                  type="number"
                  value={estimatedReadingTime}
                  onChange={(e) => setEstimatedReadingTime(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400">Passage Body</label>
              <textarea
                required
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 mt-1 font-sans"
                placeholder="Passage body text..."
              />
            </div>
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <label className="text-xs font-bold text-cyan-400">Sample Question (Optional)</label>
              <input
                type="text"
                placeholder="Question prompt"
                value={prompt1}
                onChange={(e) => setPrompt1(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Correct option A"
                  value={opt1}
                  onChange={(e) => setOpt1(e.target.value)}
                  className="bg-slate-950 border border-emerald-800 rounded-lg p-2 text-xs text-slate-100"
                />
                <input
                  type="text"
                  placeholder="Incorrect option B"
                  value={opt2}
                  onChange={(e) => setOpt2(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100"
                />
              </div>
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
                Create Passage
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
