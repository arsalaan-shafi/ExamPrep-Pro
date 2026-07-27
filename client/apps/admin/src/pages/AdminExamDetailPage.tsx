import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminExamApi, AdminExamItem, AdminSectionItem } from '../api/adminExamApi';
import { adminQuestionApi } from '../api/adminQuestionApi';
import { AdminLayout } from '../components/AdminLayout';
import { useToast } from '../contexts/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { ArrowLeft, Plus, Clock, Video, FileText, Trash2, HelpCircle } from 'lucide-react';

export const AdminExamDetailPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [exam, setExam] = useState<AdminExamItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Section Modal State
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [secType, setSecType] = useState<'VIDEO' | 'SJT' | 'NUMERICAL' | 'SPOKEN'>('VIDEO');
  const [secTitle, setSecTitle] = useState('');
  const [secTimeLimit, setSecTimeLimit] = useState<number>(300);

  // Question Modal State
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [targetSection, setTargetSection] = useState<AdminSectionItem | null>(null);
  const [qText, setQText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteSectionId, setDeleteSectionId] = useState<string | null>(null);

  const fetchDetail = async () => {
    if (!examId) return;
    setIsLoading(true);
    try {
      const res = await adminExamApi.getExams();
      const target = res.data.find((e) => e.id === examId);
      if (!target) throw new Error('Exam blueprint not found');
      setExam(target);
    } catch (err: any) {
      setError(err?.message || 'Failed to load blueprint detail');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [examId]);

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examId || !secTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await adminExamApi.createSection({
        examId,
        type: secType,
        title: secTitle,
        order: (exam?.sections.length || 0) + 1,
        timeLimitSeconds: Number(secTimeLimit),
      });
      showToast('Section added to blueprint', 'success');
      setShowSectionModal(false);
      setSecTitle('');
      fetchDetail();
    } catch (err: any) {
      showToast(err?.message || 'Failed to add section', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSection || !qText.trim()) return;

    setIsSubmitting(true);
    try {
      if (targetSection.type === 'VIDEO') {
        await adminQuestionApi.createVideoQuestion({
          sectionId: targetSection.id,
          text: qText,
          order: 1,
        });
      } else if (targetSection.type === 'SJT') {
        await adminQuestionApi.createSJTQuestion({
          sectionId: targetSection.id,
          scenario: qText,
          order: 1,
          options: [
            { label: 'A', text: 'Immediately inform the lead engineer and document issue', order: 1 },
            { label: 'B', text: 'Attempt to bypass the check to maintain release speed', order: 2 },
          ],
        });
      } else if (targetSection.type === 'NUMERICAL') {
        await adminQuestionApi.createNumQuestion({
          sectionId: targetSection.id,
          type: 'MULTIPLE_CHOICE',
          text: qText,
          order: 1,
          options: [
            { text: 'Option 1', isCorrect: true, order: 1 },
            { text: 'Option 2', isCorrect: false, order: 2 },
          ],
        });
      } else if (targetSection.type === 'SPOKEN') {
        await adminQuestionApi.createSpokenQuestion({
          sectionId: targetSection.id,
          type: 'READ_ALOUD',
          prompt: qText,
          order: 1,
        });
      }

      showToast('Question created in section', 'success');
      setShowQuestionModal(false);
      setQText('');
    } catch (err: any) {
      showToast(err?.message || 'Failed to add question', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSection = async () => {
    if (!deleteSectionId) return;
    try {
      await adminExamApi.deleteSection(deleteSectionId);
      showToast('Section deleted', 'success');
      setDeleteSectionId(null);
      fetchDetail();
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete section', 'error');
    }
  };

  if (isLoading || !exam) {
    return (
      <AdminLayout>
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <button
          onClick={() => navigate('/exams')}
          className="text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Assessment List
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between shadow-xl">
          <div>
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Exam Blueprint</span>
            <h1 className="text-2xl font-bold text-slate-100">{exam.title}</h1>
            <p className="text-sm text-slate-400 mt-0.5">{exam.description || 'No description'}</p>
          </div>
          <button
            onClick={() => setShowSectionModal(true)}
            className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm rounded-xl shadow-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Section Module
          </button>
        </div>

        {/* Section List */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Configured Sections</h3>

          {exam.sections.map((sec, idx) => (
            <div key={sec.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-cyan-950 text-cyan-400 flex items-center justify-center font-bold text-xs border border-cyan-800">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-cyan-400 uppercase">{sec.type}</span>
                      <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {sec.timeLimitSeconds ? `${Math.floor(sec.timeLimitSeconds / 60)} mins` : 'Untimed'}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-100">{sec.title}</h4>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setTargetSection(sec);
                      setShowQuestionModal(true);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-lg border border-slate-700 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </button>
                  <button
                    onClick={() => setDeleteSectionId(sec.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Section Modal */}
        {showSectionModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <form onSubmit={handleAddSection} className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-100">Add Section Module</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Module Type</label>
                <select
                  value={secType}
                  onChange={(e: any) => setSecType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none"
                >
                  <option value="VIDEO">Video Interview</option>
                  <option value="SJT">Situational Judgement (SJT)</option>
                  <option value="NUMERICAL">Numerical Reasoning</option>
                  <option value="SPOKEN">Spoken English</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Section Title</label>
                <input
                  type="text"
                  required
                  value={secTitle}
                  onChange={(e) => setSecTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none"
                  placeholder="e.g. Video Interview Module"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Time Limit (Seconds)</label>
                <input
                  type="number"
                  required
                  value={secTimeLimit}
                  onChange={(e) => setSecTimeLimit(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowSectionModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-cyan-600 text-white text-xs font-semibold rounded-xl shadow-lg">
                  {isSubmitting ? 'Saving...' : 'Add Section'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Add Question Modal */}
        {showQuestionModal && targetSection && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <form onSubmit={handleAddQuestion} className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-100">Add Question to {targetSection.type}</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Question Prompt / Scenario</label>
                <textarea
                  rows={4}
                  required
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none"
                  placeholder="Type the question text..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowQuestionModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-cyan-600 text-white text-xs font-semibold rounded-xl shadow-lg">
                  {isSubmitting ? 'Saving...' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        )}

        <ConfirmModal
          isOpen={!!deleteSectionId}
          title="Delete Section?"
          message="Are you sure you want to delete this section module?"
          onConfirm={handleDeleteSection}
          onCancel={() => setDeleteSectionId(null)}
        />
      </div>
    </AdminLayout>
  );
};
