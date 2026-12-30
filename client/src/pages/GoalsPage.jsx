import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ConfettiBurst } from '../components/ConfettiBurst';

const EMPTY_GOAL = {
  title: '',
  description: '',
  type: 'daily',
  priority: 'medium',
  dueDate: '',
  durationMinutes: 30,
  topicTag: '',
};

export function GoalsPage() {
  const { refreshUser } = useAuth();
  const [tab, setTab] = useState('goals'); // 'goals' | 'plans'
  const [filterType, setFilterType] = useState('all'); // 'all' | 'daily' | 'weekly' | 'plan_task'
  const [goals, setGoals] = useState([]);
  const [studyPlans, setStudyPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [celebrate, setCelebrate] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(EMPTY_GOAL);

  const loadAll = async () => {
    try {
      const [goalsRes, plansRes] = await Promise.all([
        api.get('/goals'),
        api.get('/study-plans'),
      ]);
      setGoals(goalsRes.data.data.goals || []);
      setStudyPlans(plansRes.data.data.studyPlans || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingGoal(null);
    setForm(EMPTY_GOAL);
    setModalOpen(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title,
      description: goal.description || '',
      type: goal.type || 'daily',
      priority: goal.priority || 'medium',
      dueDate: goal.dueDate ? new Date(goal.dueDate).toISOString().slice(0, 10) : '',
      durationMinutes: goal.durationMinutes || 30,
      topicTag: goal.topicTag || '',
    });
    setModalOpen(true);
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Please enter a goal title.');
      return;
    }
    try {
      const payload = {
        ...form,
        dueDate: form.dueDate || null,
        durationMinutes: Number(form.durationMinutes) || 30,
      };
      if (editingGoal) {
        await api.put(`/goals/${editingGoal._id}`, payload);
        toast.success('Goal updated.');
      } else {
        await api.post('/goals', payload);
        toast.success('Goal created!');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleToggleGoal = async (goal) => {
    try {
      const { data } = await api.put(`/goals/${goal._id}`, {
        isCompleted: !goal.isCompleted,
      });
      if (!goal.isCompleted) {
        toast.success('Goal completed!');
        if (data.data?.newlyUnlocked?.length) {
          setCelebrate(true);
          setTimeout(() => setCelebrate(false), 1600);
          toast.success(`Badge unlocked: ${data.data.newlyUnlocked[0].title}!`);
        }
        refreshUser();
      }
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      await api.delete(`/goals/${goalId}`);
      toast.success('Goal deleted.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeletePlan = async (plan) => {
    if (!window.confirm(`Delete study plan "${plan.title}" and all its tasks?`)) return;
    try {
      await api.delete(`/study-plans/${plan._id}`);
      toast.success('Study plan deleted.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const filteredGoals =
    filterType === 'all' ? goals : goals.filter((g) => g.type === filterType);

  const completedCount = goals.filter((g) => g.isCompleted).length;

  return (
    <div className="space-y-6">
      <ConfettiBurst show={celebrate} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24143D]">
            Learning Goals & Study Plans
          </h1>
          <p className="text-sm text-[#6B5A87] mt-1">
            {completedCount}/{goals.length} total tasks completed · Manage daily goals and saved AI schedules.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/loop-ai"
            state={{ prompt: 'Create a 7-day study plan for Data Structures. I need to cover trees, graphs and heaps.' }}
            className="px-4 py-2.5 rounded-xl bg-[#F5F1FA] border border-[#D6BFFF] text-sm font-semibold text-[#6941A5] hover:bg-[#EAE0FA] transition inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" /> AI Study Planner
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="ll-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Goal
          </button>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex items-center gap-2 border-b border-[#EAE1F7]">
        {[
          { key: 'goals', label: `All Goals & Tasks (${goals.length})` },
          { key: 'plans', label: `Saved Study Plans (${studyPlans.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition -mb-px ${
              tab === t.key
                ? 'border-[#6941A5] text-[#6941A5]'
                : 'border-transparent text-[#6B5A87] hover:text-[#24143D]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-[#EFE8FA] animate-pulse" />
      ) : tab === 'goals' ? (
        <div className="space-y-4">
          {/* Type filter pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'daily', label: 'Daily Goals' },
              { key: 'weekly', label: 'Weekly Goals' },
              { key: 'plan_task', label: 'Study Plan Tasks' },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilterType(f.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  filterType === f.key
                    ? 'bg-[#6941A5] text-white'
                    : 'bg-white border border-[#E2D4F6] text-[#4E3B6E] hover:bg-[#F5F1FA]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredGoals.length === 0 ? (
            <div className="ll-card p-10 text-center">
              <Target className="w-10 h-10 text-[#6941A5] mx-auto mb-3" />
              <p className="font-display font-bold text-lg text-[#24143D]">No goals in this view</p>
              <p className="text-sm text-[#6B5A87] mt-1">
                Create a daily or weekly goal, or generate a study plan with Loop AI.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredGoals.map((goal) => (
                <div
                  key={goal._id}
                  className="ll-card p-4 flex items-start gap-3 hover:border-[#D6BFFF] transition"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleGoal(goal)}
                    className="mt-0.5 shrink-0"
                  >
                    {goal.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#A792C7]" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`text-sm font-bold ${
                          goal.isCompleted ? 'line-through text-[#8C7CA6]' : 'text-[#24143D]'
                        }`}
                      >
                        {goal.title}
                      </p>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          goal.priority === 'high'
                            ? 'bg-rose-50 text-rose-600'
                            : goal.priority === 'medium'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-[#F5F1FA] text-[#6941A5]'
                        }`}
                      >
                        {goal.priority}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EFE8FA] text-[#382451]">
                        {goal.type === 'plan_task'
                          ? `Day ${goal.dayNumber || 1}`
                          : goal.type}
                      </span>
                    </div>
                    {goal.description && (
                      <p className="text-xs text-[#6B5A87] mt-1">{goal.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-[#73638D]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {goal.durationMinutes || 30} min
                      </span>
                      {goal.dueDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />{' '}
                          {new Date(goal.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      {goal.topicTag && (
                        <span className="font-medium text-[#6941A5]">#{goal.topicTag}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      className="p-1.5 rounded-lg text-[#6B5A87] hover:bg-[#F5F1FA]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(goal._id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : studyPlans.length === 0 ? (
        <div className="ll-card p-10 text-center">
          <Sparkles className="w-10 h-10 text-[#6941A5] mx-auto mb-3" />
          <h3 className="font-display font-bold text-lg text-[#24143D]">No saved study plans yet</h3>
          <p className="text-sm text-[#6B5A87] mt-1 max-w-md mx-auto">
            Ask Loop AI to craft a day-wise schedule for any subject and click Save Study Plan to track it right here.
          </p>
          <Link to="/app/loop-ai" className="mt-5 inline-flex items-center gap-2 ll-btn-primary px-5 py-2.5 text-sm">
            <Sparkles className="w-4 h-4" /> Open Loop AI Planner
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {studyPlans.map((plan) => (
            <div key={plan._id} className="ll-card p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#EFE8FA]">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EFE8FA] text-[#6941A5] text-xs font-bold">
                    {plan.subject} · {plan.durationDays} days
                  </span>
                  <h3 className="mt-2 font-display text-xl font-extrabold text-[#24143D]">
                    {plan.title}
                  </h3>
                  {plan.summary && (
                    <p className="text-sm text-[#6B5A87] mt-1">{plan.summary}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePlan(plan)}
                  className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 self-start"
                  title="Delete study plan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-semibold text-[#4E3B6E] mb-1.5">
                  <span>
                    Progress ({plan.completedTasks}/{plan.totalTasks} tasks)
                  </span>
                  <span>{plan.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#EFE8FA] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6941A5] transition-all duration-500"
                    style={{ width: `${plan.progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 grid md:grid-cols-2 gap-3">
                {(plan.tasks || []).map((t) => (
                  <div
                    key={t._id}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF8FD] border border-[#EFE8FA]"
                  >
                    <button type="button" onClick={() => handleToggleGoal(t)} className="mt-0.5 shrink-0">
                      {t.isCompleted ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                      ) : (
                        <Circle className="w-4.5 h-4.5 text-[#A792C7]" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-bold ${
                          t.isCompleted ? 'line-through text-[#8C7CA6]' : 'text-[#24143D]'
                        }`}
                      >
                        Day {t.dayNumber}: {t.title}
                      </p>
                      <p className="text-[11px] text-[#73638D] mt-0.5">
                        {t.durationMinutes} min · {t.taskKind}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Goal Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24143D]/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#EAE1F7] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-extrabold text-[#24143D]">
                {editingGoal ? 'Edit Learning Goal' : 'New Learning Goal'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-xl hover:bg-[#F5F1FA]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGoal} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#24143D] mb-1">Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g., Practice 5 graph BFS problems"
                  className="ll-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#24143D] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Optional details..."
                  className="ll-input resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                    className="ll-input"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    className="ll-input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1">Deadline</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                    className="ll-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1">Minutes</label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={form.durationMinutes}
                    onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                    className="ll-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#24143D] mb-1">Topic Tag</label>
                <input
                  type="text"
                  value={form.topicTag}
                  onChange={(e) => setForm((f) => ({ ...f, topicTag: e.target.value }))}
                  placeholder="e.g., Data Structures"
                  className="ll-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#DFD4F0] text-sm font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="ll-btn-primary px-6 py-2.5 text-sm">
                  {editingGoal ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
