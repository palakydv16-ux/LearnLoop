import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Edit3,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  DynamicIcon,
  SUBJECT_COLOR_OPTIONS,
  SUBJECT_ICON_OPTIONS,
} from '../components/DynamicIcon';
import { ConfettiBurst } from '../components/ConfettiBurst';

const EMPTY_SUBJECT_FORM = {
  name: '',
  description: '',
  color: '#6941A5',
  icon: 'BookOpen',
};

export function SubjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [activeId, setActiveId] = useState(searchParams.get('active') || '');
  const [loading, setLoading] = useState(true);
  const [celebrate, setCelebrate] = useState(false);

  // Subject modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [subjectForm, setSubjectForm] = useState(EMPTY_SUBJECT_FORM);
  const [savingSubject, setSavingSubject] = useState(false);

  // Topic form state
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicNotes, setNewTopicNotes] = useState('');
  const [editingTopicId, setEditingTopicId] = useState(null);
  const [editingTopicForm, setEditingTopicForm] = useState({ title: '', notes: '' });

  const loadSubjects = async (preferId) => {
    try {
      const { data } = await api.get('/subjects');
      const list = data.data.subjects || [];
      setSubjects(list);
      const target = preferId || activeId || searchParams.get('active');
      if (target && list.some((s) => s._id === target)) {
        setActiveId(target);
      } else if (list.length) {
        setActiveId(list[0]._id);
      } else {
        setActiveId('');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const activeSubject = subjects.find((s) => s._id === activeId) || null;

  const openCreateModal = () => {
    setEditingSubject(null);
    setSubjectForm(EMPTY_SUBJECT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (sub) => {
    setEditingSubject(sub);
    setSubjectForm({
      name: sub.name,
      description: sub.description || '',
      color: sub.color || '#6941A5',
      icon: sub.icon || 'BookOpen',
    });
    setModalOpen(true);
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    if (!subjectForm.name.trim()) {
      toast.error('Subject name is required.');
      return;
    }
    setSavingSubject(true);
    try {
      if (editingSubject) {
        await api.put(`/subjects/${editingSubject._id}`, subjectForm);
        toast.success('Subject updated!');
        await loadSubjects(editingSubject._id);
      } else {
        const { data } = await api.post('/subjects', subjectForm);
        toast.success('Subject added!');
        await loadSubjects(data.data.subject._id);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingSubject(false);
    }
  };

  const handleDeleteSubject = async (sub) => {
    if (!window.confirm(`Delete "${sub.name}" and all its topics?`)) return;
    try {
      await api.delete(`/subjects/${sub._id}`);
      toast.success('Subject deleted.');
      await loadSubjects();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!activeSubject || !newTopicTitle.trim()) return;
    try {
      await api.post(`/subjects/${activeSubject._id}/topics`, {
        title: newTopicTitle.trim(),
        notes: newTopicNotes.trim(),
      });
      setNewTopicTitle('');
      setNewTopicNotes('');
      toast.success('Topic added!');
      await loadSubjects(activeSubject._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleToggleTopic = async (topic) => {
    if (!activeSubject) return;
    try {
      const { data } = await api.put(`/subjects/${activeSubject._id}/topics/${topic._id}`, {
        isCompleted: !topic.isCompleted,
      });
      if (!topic.isCompleted) {
        toast.success('Topic marked completed!');
        if (data.data?.newlyUnlocked?.length) {
          setCelebrate(true);
          setTimeout(() => setCelebrate(false), 1600);
          toast.success(`Badge unlocked: ${data.data.newlyUnlocked[0].title}!`);
        }
        refreshUser();
      }
      await loadSubjects(activeSubject._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSaveTopicEdit = async (topicId) => {
    if (!activeSubject || !editingTopicForm.title.trim()) return;
    try {
      await api.put(`/subjects/${activeSubject._id}/topics/${topicId}`, editingTopicForm);
      setEditingTopicId(null);
      toast.success('Topic updated.');
      await loadSubjects(activeSubject._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteTopic = async (topicId) => {
    if (!activeSubject) return;
    try {
      await api.delete(`/subjects/${activeSubject._id}/topics/${topicId}`);
      toast.success('Topic deleted.');
      await loadSubjects(activeSubject._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst show={celebrate} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24143D]">
            My Subjects
          </h1>
          <p className="text-sm text-[#6B5A87] mt-1">
            Organize your courses, add topics, and track your completion progress.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="ll-btn-primary px-5 py-2.5 text-sm inline-flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Subject
        </button>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-[#EFE8FA] animate-pulse" />
      ) : subjects.length === 0 ? (
        <div className="ll-card p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#F5F1FA] text-[#6941A5] flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#24143D]">No subjects yet</h2>
          <p className="text-sm text-[#6B5A87] mt-2 max-w-md mx-auto">
            Add subjects like Data Structures, Operating Systems, DBMS, Computer Networks, or Mathematics to begin tracking topics.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-6 ll-btn-primary px-6 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Your First Subject
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Subject list */}
          <div className="lg:col-span-4 space-y-3">
            {subjects.map((sub) => {
              const selected = activeSubject?._id === sub._id;
              return (
                <button
                  key={sub._id}
                  type="button"
                  onClick={() => {
                    setActiveId(sub._id);
                    setSearchParams({ active: sub._id });
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition ${
                    selected
                      ? 'bg-white border-[#6941A5] shadow-md'
                      : 'bg-white/75 border-[#EAE1F7] hover:border-[#D6BFFF] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: sub.color || '#6941A5' }}
                    >
                      <DynamicIcon name={sub.icon} className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-[#24143D] truncate">{sub.name}</h3>
                      <p className="text-xs text-[#73638D]">
                        {sub.completedTopics}/{sub.totalTopics} topics · {sub.progress}%
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-[#EFE8FA] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${sub.progress}%`, backgroundColor: sub.color || '#6941A5' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active subject topics panel */}
          {activeSubject && (
            <div className="lg:col-span-8 ll-card p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#EFE8FA]">
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-sm"
                    style={{ backgroundColor: activeSubject.color || '#6941A5' }}
                  >
                    <DynamicIcon name={activeSubject.icon} className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-[#24143D]">
                      {activeSubject.name}
                    </h2>
                    {activeSubject.description && (
                      <p className="text-sm text-[#6B5A87] mt-1">{activeSubject.description}</p>
                    )}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="w-44 h-2 rounded-full bg-[#EFE8FA] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${activeSubject.progress}%`,
                            backgroundColor: activeSubject.color || '#6941A5',
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-[#382451]">
                        {activeSubject.progress}% complete ({activeSubject.completedTopics}/{activeSubject.totalTopics})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(activeSubject)}
                    className="p-2 rounded-xl border border-[#EAE1F7] text-[#382451] hover:bg-[#F5F1FA] transition"
                    title="Edit subject"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubject(activeSubject)}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
                    title="Delete subject"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Add Topic Form */}
              <form onSubmit={handleAddTopic} className="mt-5 grid sm:grid-cols-12 gap-3">
                <input
                  type="text"
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                  placeholder="Add a topic (e.g., Binary Search Trees)..."
                  className="ll-input sm:col-span-5"
                />
                <input
                  type="text"
                  value={newTopicNotes}
                  onChange={(e) => setNewTopicNotes(e.target.value)}
                  placeholder="Short notes (optional)"
                  className="ll-input sm:col-span-5"
                />
                <button
                  type="submit"
                  className="ll-btn-primary sm:col-span-2 py-2.5 text-sm inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>

              {/* Topic List */}
              <div className="mt-6 space-y-2.5">
                {activeSubject.topics?.length === 0 ? (
                  <p className="text-sm text-[#73638D] text-center py-8 bg-[#FAF8FD] rounded-2xl border border-dashed border-[#DFD4F0]">
                    No topics added yet. Add your first topic above to start tracking progress!
                  </p>
                ) : (
                  activeSubject.topics.map((topic) => (
                    <div
                      key={topic._id}
                      className="p-3.5 rounded-xl border border-[#EFE8FA] bg-[#FAF8FD] hover:border-[#D6BFFF] transition"
                    >
                      {editingTopicId === topic._id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editingTopicForm.title}
                            onChange={(e) =>
                              setEditingTopicForm((f) => ({ ...f, title: e.target.value }))
                            }
                            className="ll-input"
                          />
                          <input
                            type="text"
                            value={editingTopicForm.notes}
                            onChange={(e) =>
                              setEditingTopicForm((f) => ({ ...f, notes: e.target.value }))
                            }
                            placeholder="Notes"
                            className="ll-input"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveTopicEdit(topic._id)}
                              className="ll-btn-primary px-4 py-1.5 text-xs"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTopicId(null)}
                              className="px-4 py-1.5 text-xs rounded-xl border border-[#DFD4F0] text-[#382451]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleTopic(topic)}
                            className="mt-0.5 shrink-0"
                            aria-label={topic.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                          >
                            {topic.isCompleted ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : (
                              <Circle className="w-5 h-5 text-[#A792C7]" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                topic.isCompleted ? 'line-through text-[#8C7CA6]' : 'text-[#24143D]'
                              }`}
                            >
                              {topic.title}
                            </p>
                            {topic.notes && (
                              <p className="text-xs text-[#6B5A87] mt-0.5">{topic.notes}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTopicId(topic._id);
                                setEditingTopicForm({
                                  title: topic.title,
                                  notes: topic.notes || '',
                                });
                              }}
                              className="p-1.5 rounded-lg text-[#6B5A87] hover:bg-[#EFE8FA]"
                              title="Edit topic"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTopic(topic._id)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                              title="Delete topic"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24143D]/45 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#EAE1F7] p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-xl font-extrabold text-[#24143D]">
                  {editingSubject ? 'Edit Subject' : 'Add New Subject'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-[#F5F1FA]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveSubject} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1.5">
                    Subject name
                  </label>
                  <input
                    type="text"
                    value={subjectForm.name}
                    onChange={(e) => setSubjectForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g., Data Structures"
                    className="ll-input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={subjectForm.description}
                    onChange={(e) =>
                      setSubjectForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="What will you master in this subject?"
                    className="ll-input resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-2">
                    Accent color
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {SUBJECT_COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSubjectForm((f) => ({ ...f, color: c }))}
                        className={`w-8 h-8 rounded-full transition ${
                          subjectForm.color === c ? 'ring-2 ring-offset-2 ring-[#24143D] scale-110' : ''
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={`Select color ${c}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-2">
                    Icon
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {SUBJECT_ICON_OPTIONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setSubjectForm((f) => ({ ...f, icon: ic }))}
                        className={`p-2.5 rounded-xl border flex items-center justify-center transition ${
                          subjectForm.icon === ic
                            ? 'bg-[#6941A5] border-[#6941A5] text-white'
                            : 'bg-[#FAF8FD] border-[#EAE1F7] text-[#382451] hover:border-[#6941A5]'
                        }`}
                      >
                        <DynamicIcon name={ic} className="w-5 h-5" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#DFD4F0] text-sm font-semibold text-[#382451]"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={savingSubject} className="ll-btn-primary px-6 py-2.5 text-sm">
                    {savingSubject ? 'Saving...' : editingSubject ? 'Save Changes' : 'Create Subject'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
