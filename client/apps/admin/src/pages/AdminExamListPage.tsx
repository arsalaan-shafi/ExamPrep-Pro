import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminExamApi, AdminExamItem } from '../api/adminExamApi';
import { AdminLayout } from '../components/AdminLayout';
import { useToast } from '../contexts/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { FileText, Plus, CheckCircle2, XCircle, Edit, Trash2, Search, ArrowRight } from 'lucide-react';

export const AdminExamListPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [exams, setExams] = useState<AdminExamItem[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteExamId, setDeleteExamId] = useState<string | null>(null);

  const fetchExams = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminExamApi.getExams();
      setExams(res.data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load exams list');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await adminExamApi.createExam({ title: newTitle, description: newDescription });
      showToast('Assessment created successfully', 'success');
      setShowCreateModal(false);
      setNewTitle('');
      setNewDescription('');
      fetchExams();
    } catch (err: any) {
      showToast(err?.message || 'Failed to create assessment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async (exam: AdminExamItem) => {
    try {
      await adminExamApi.updateExam(exam.id, { isPublished: !exam.isPublished });
      showToast(`Assessment ${!exam.isPublished ? 'published' : 'unpublished'}`, 'success');
      fetchExams();
    } catch (err: any) {
      showToast(err?.message || 'Failed to update publish state', 'error');
    }
  };

  const handleDeleteExam = async () => {
    if (!deleteExamId) return;
    try {
      await adminExamApi.deleteExam(deleteExamId);
      showToast('Assessment deleted successfully', 'success');
      setDeleteExamId(null);
      fetchExams();
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete assessment', 'error');
    }
  };

  const filteredExams = exams.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.description && e.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-100">Assessment Management</h1>
            <p className="text-slate-400 text-sm mt-1">Configure assessment blueprints, sections, and question banks</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm rounded-xl shadow-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Assessment
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search assessments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Exams Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {isLoading ? (
            <div className="h-48 bg-slate-950 animate-pulse" />
          ) : filteredExams.length === 0 ? (
            <div className="p-12 text-center text-slate-500">No assessments found.</div>
          ) : (
            <table className="w-full text-left text-sm text-slate-200">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400 bg-slate-950/60">
                  <th className="p-4">Title & Description</th>
                  <th className="p-4">Sections</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map((exam) => (
                  <tr key={exam.id} className="border-b border-slate-800/50 hover:bg-slate-850">
                    <td className="p-4">
                      <h4 className="font-bold text-slate-100">{exam.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{exam.description || 'No description'}</p>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-semibold px-2.5 py-1 bg-slate-800 text-slate-300 rounded-full border border-slate-700">
                        {exam.sections.length} Sections
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleTogglePublish(exam)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                          exam.isPublished
                            ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {exam.isPublished ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {exam.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="p-4 text-xs text-slate-400 font-mono">
                      {new Date(exam.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => navigate(`/exams/${exam.id}`)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold rounded-lg border border-slate-700 inline-flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" /> Build
                      </button>
                      <button
                        onClick={() => setDeleteExamId(exam.id)}
                        className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateExam}
              className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
            >
              <h3 className="text-lg font-bold text-slate-100">Create New Assessment Blueprint</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Assessment Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  placeholder="e.g. Senior Software Engineering Assessment"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  placeholder="Brief summary of requirements and structure"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-xl shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating...' : 'Create Assessment'}
                </button>
              </div>
            </form>
          </div>
        )}

        <ConfirmModal
          isOpen={!!deleteExamId}
          title="Delete Assessment?"
          message="Are you sure you want to delete this assessment blueprint? This operation soft-deletes the exam and its section configurations."
          confirmText="Yes, Delete Blueprint"
          onConfirm={handleDeleteExam}
          onCancel={() => setDeleteExamId(null)}
        />
      </div>
    </AdminLayout>
  );
};
