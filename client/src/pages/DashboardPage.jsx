import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  HelpCircle,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DynamicIcon } from '../components/DynamicIcon';
import { LoopMascot } from '../components/LoopMascot';
import { ConfettiBurst } from '../components/ConfettiBurst';

export function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [celebrate, setCelebrate] = useState(false);

  const loadDashboard = async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const toggleGoal = async (goal) => {
    try {
      const res = await api.put(`/goals/${goal._id}`, { isCompleted: !goal.isCompleted });
      if (!goal.isCompleted) {
        toast.success('Goal completed! Nice work.');
        if (res.data.data?.newlyUnlocked?.length) {
          setCelebrate(true);
          setTimeout(() => setCelebrate(false), 1600);
          toast.success(`Badge unlocked: ${res.data.data.newlyUnlocked[0].title}!`);
        }
        refreshUser();
      }
      loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 rounded-2xl bg-[#EFE8FA]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#EFE8FA]" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-2xl bg-[#EFE8FA]" />
          <div className="h-64 rounded-2xl bg-[#EFE8FA]" />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const todayGoals = data?.todayGoals || [];
  const continueLearning = data?.continueLearning || [];
  const upcomingTasks = data?.upcomingTasks || [];
  const recentActivities = data?.recentActivities || [];
  const recentBadges = data?.recentBadges || [];
  const weeklyCalendar = data?.weeklyCalendar || [];

  const firstName = (data?.greetingName || user?.name || 'Student').split(' ')[0];

  const statCards = [
    {
      label: 'Current Streak',
      value: `${stats.currentStreak || 0}d`,
      sub: `Longest: ${stats.longestStreak || 0}d`,
      icon: Flame,
      accent: 'text-orange-500 bg-orange-50',
    },
    {
      label: 'Total Subjects',
      value: stats.totalSubjects || 0,
      sub: `${stats.completedTopics || 0}/${stats.totalTopics || 0} topics done`,
      icon: BookOpen,
      accent: 'text-[#6941A5] bg-[#F5F1FA]',
    },
    {
      label: 'Quizzes Completed',
      value: stats.totalQuizzes || 0,
      sub: stats.totalQuizzes ? 'Keep practicing!' : 'Try your first quiz',
      icon: HelpCircle,
      accent: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Average Quiz Score',
      value: `${stats.averageQuizScore || 0}%`,
      sub: stats.totalQuizzes ? 'Across all attempts' : 'No attempts yet',
      icon: TrendingUp,
      accent: 'text-emerald-600 bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-6">
      <ConfettiBurst show={celebrate} />

      {/* Welcome Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl ll-sidebar-gradient text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl overflow-hidden relative"
      >
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D6BFFF]">
            Learn · Practice · Grow
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-2 text-sm text-[#E6DAF9] leading-relaxed">
            {stats.todayProgress > 0
              ? `You’re ${stats.todayProgress}% through today’s learning goal. Keep your momentum going!`
              : 'Ready to learn something new today? Complete a topic, goal, or quiz to extend your streak.'}
          </p>

          {/* Today's progress bar */}
          <div className="mt-5 max-w-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-[#D6BFFF] mb-1.5">
              <span>Today’s Learning Progress</span>
              <span>{stats.todayProgress || 0}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D6BFFF] to-white transition-all duration-500"
                style={{ width: `${stats.todayProgress || 0}%` }}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/app/loop-ai"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#24143D] text-sm font-bold hover:bg-[#F5F1FA] transition"
            >
              <Sparkles className="w-4 h-4 text-[#6941A5]" /> Ask Loop AI
            </Link>
            <Link
              to="/app/quizzes"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/12 border border-white/20 text-white text-sm font-semibold hover:bg-white/20 transition"
            >
              Start a Quiz <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="hidden md:flex shrink-0 items-center justify-center pr-2">
          <LoopMascot size={140} state={celebrate ? 'celebrate' : 'idle'} showShadow={false} />
        </div>
      </motion.section>

      {/* Core Metric Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, accent }) => (
          <div key={label} className="ll-card p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#6B5A87]">{label}</span>
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                <Icon className="w-4.5 h-4.5" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#24143D]">
              {value}
            </p>
            <p className="mt-1 text-xs text-[#73638D]">{sub}</p>
          </div>
        ))}
      </section>

      {/* Weekly Streak Calendar + Today's Learning Goals */}
      <section className="grid lg:grid-cols-12 gap-6">
        {/* Today's Goals */}
        <div className="lg:col-span-7 ll-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-lg text-[#24143D]">Today’s Learning Goals</h2>
              <p className="text-xs text-[#73638D]">Check off tasks to build your streak</p>
            </div>
            <Link to="/app/goals" className="text-xs font-bold text-[#6941A5] hover:underline flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {todayGoals.length === 0 ? (
            <div className="rounded-2xl bg-[#F5F1FA] p-6 text-center">
              <Target className="w-8 h-8 text-[#6941A5] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#24143D]">No daily goals yet</p>
              <p className="text-xs text-[#6B5A87] mt-1">Add a goal or ask Loop AI to generate a study plan.</p>
              <Link to="/app/goals" className="mt-4 inline-flex items-center gap-1.5 ll-btn-primary px-4 py-2 text-xs">
                Create Goal
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {todayGoals.map((goal) => (
                <li
                  key={goal._id}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF8FD] border border-[#EFE8FA] hover:border-[#D6BFFF] transition"
                >
                  <button
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className="mt-0.5 text-[#6941A5] shrink-0"
                    aria-label={goal.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {goal.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#A792C7]" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        goal.isCompleted ? 'line-through text-[#8C7CA6]' : 'text-[#24143D]'
                      }`}
                    >
                      {goal.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[#73638D]">
                      {goal.topicTag && (
                        <span className="px-2 py-0.5 rounded-full bg-[#EFE8FA] text-[#6941A5] font-medium">
                          {goal.topicTag}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {goal.durationMinutes || 30} min
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Weekly Learning Calendar */}
        <div className="lg:col-span-5 ll-card-lavender p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display font-bold text-lg text-[#24143D]">Weekly Consistency</h2>
                <p className="text-xs text-[#6B5A87]">Active days over the last 7 days</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-xs font-bold text-orange-600 border border-orange-100">
                <Flame className="w-3.5 h-3.5" /> {stats.currentStreak || 0}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 mt-4">
              {weeklyCalendar.map((day) => (
                <div
                  key={day.dateKey}
                  className={`rounded-2xl py-3 flex flex-col items-center justify-center border transition ${
                    day.active
                      ? 'bg-[#6941A5] border-[#6941A5] text-white shadow-sm'
                      : day.isToday
                      ? 'bg-white border-[#6941A5] text-[#24143D]'
                      : 'bg-white/70 border-[#E2D4F6] text-[#6B5A87]'
                  }`}
                >
                  <span className="text-[10px] font-semibold uppercase">{day.label}</span>
                  <span className="mt-1 text-sm font-extrabold">{day.dayNumber}</span>
                  {day.active && <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#D6BFFF]" />}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Loop AI card */}
          <Link
            to="/app/loop-ai"
            className="mt-6 flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#E2D4F6] hover:border-[#6941A5] transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5F1FA] text-[#6941A5] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#24143D]">Need a 7-day study plan?</p>
                <p className="text-xs text-[#6B5A87]">Chat with Loop AI and save tasks directly.</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#6941A5] shrink-0" />
          </Link>
        </div>
      </section>

      {/* Continue Learning + Upcoming Tasks */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ll-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-[#24143D]">Continue Learning</h2>
            <Link to="/app/subjects" className="text-xs font-bold text-[#6941A5] hover:underline flex items-center gap-1">
              All Subjects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {continueLearning.length === 0 ? (
            <div className="rounded-2xl bg-[#F5F1FA] p-6 text-center">
              <BookOpen className="w-8 h-8 text-[#6941A5] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#24143D]">Add your first subject</p>
              <p className="text-xs text-[#6B5A87] mt-1">
                Organize courses like Data Structures, OS, DBMS, or Mathematics.
              </p>
              <Link to="/app/subjects" className="mt-4 inline-flex ll-btn-primary px-4 py-2 text-xs">
                Add Subject
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {continueLearning.map((sub) => (
                <Link
                  key={sub._id}
                  to={`/app/subjects?active=${sub._id}`}
                  className="p-4 rounded-2xl border border-[#EAE1F7] bg-[#FAF8FD] hover:border-[#6941A5] hover:bg-white transition"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: sub.color || '#6941A5' }}
                    >
                      <DynamicIcon name={sub.icon} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#24143D] truncate">{sub.name}</h3>
                      <p className="text-xs text-[#73638D]">
                        {sub.completedTopics}/{sub.totalTopics} topics completed
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] font-semibold text-[#5A467A] mb-1">
                      <span>Progress</span>
                      <span>{sub.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EAE1F7] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${sub.progress}%`,
                          backgroundColor: sub.color || '#6941A5',
                        }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Study Tasks */}
        <div className="lg:col-span-5 ll-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-[#24143D]">Upcoming Study Tasks</h2>
            <Link to="/app/goals" className="text-xs font-bold text-[#6941A5] hover:underline">
              View all
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-[#73638D] py-8 text-center">
              All clear! No pending tasks right now.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {upcomingTasks.map((task) => (
                <li key={task._id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF8FD] border border-[#EFE8FA]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#24143D] truncate">{task.title}</p>
                    <p className="text-[11px] text-[#73638D]">
                      {task.dueDate
                        ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                        : task.type === 'weekly'
                        ? 'Weekly goal'
                        : 'Daily goal'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      task.priority === 'high'
                        ? 'bg-rose-50 text-rose-600'
                        : task.priority === 'medium'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-[#EFE8FA] text-[#6941A5]'
                    }`}
                  >
                    {task.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Recently Completed Activities + Unlocked Badges */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 ll-card p-6">
          <h2 className="font-display font-bold text-lg text-[#24143D] mb-4">
            Recently Completed Activities
          </h2>
          {recentActivities.length === 0 ? (
            <p className="text-sm text-[#73638D] py-6 text-center">
              Complete a topic, goal, or quiz to see your learning timeline here.
            </p>
          ) : (
            <ul className="space-y-3">
              {recentActivities.map((act) => (
                <li key={act._id} className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#F5F1FA] text-[#6941A5] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#24143D] truncate">{act.label}</p>
                    <p className="text-[11px] text-[#8C7CA6]">
                      {new Date(act.createdAt).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5 ll-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-[#24143D]">Recently Unlocked Badges</h2>
            <Link to="/app/achievements" className="text-xs font-bold text-[#6941A5] hover:underline">
              All Badges
            </Link>
          </div>
          {recentBadges.length === 0 ? (
            <div className="text-center py-6">
              <Trophy className="w-8 h-8 text-[#C2ADE8] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#5A467A]">No badges unlocked yet</p>
              <p className="text-xs text-[#8C7CA6] mt-1">
                Complete your first topic or quiz to unlock “First Step”!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {recentBadges.map((b) => (
                <Link
                  key={b.key}
                  to="/app/achievements"
                  className="p-3.5 rounded-2xl bg-[#F5F1FA] border border-[#E2D4F6] flex items-center gap-2.5 hover:border-[#6941A5] transition"
                >
                  <div
                    className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: b.color || '#6941A5' }}
                  >
                    <DynamicIcon name={b.icon} className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#24143D] truncate">{b.title}</p>
                    <p className="text-[10px] font-semibold text-[#6941A5]">
                      {b.claimed ? 'Claimed' : 'Ready to claim!'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
