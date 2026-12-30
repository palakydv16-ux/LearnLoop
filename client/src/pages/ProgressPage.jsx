import { useEffect, useState } from 'react';
import { CheckCircle2, Flame, HelpCircle, Target, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';

export function ProgressPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/progress')
      .then((res) => setData(res.data.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-2xl bg-[#D6BFFF]" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl bg-[#D6BFFF]" />
          <div className="h-72 rounded-2xl bg-[#D6BFFF]" />
        </div>
      </div>
    );
  }

  const s = data?.summary || {};
  const subjects = data?.subjectProgress || [];
  const quizTrend = data?.quizTrend || [];
  const calendar = data?.activityCalendar || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24143D]">
          Learning Progress
        </h1>
        <p className="text-sm text-[#5A467A] mt-1">
          Clear, meaningful insights into your consistency, subjects, and quiz growth.
        </p>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ll-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A467A]">
            <span>Topic Mastery</span>
            <Target className="w-4 h-4 text-[#6941A5]" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#24143D]">
            {s.topicCompletionRate || 0}%
          </p>
          <p className="text-xs text-[#5A467A] mt-1">
            {s.completedTopics || 0}/{s.totalTopics || 0} topics completed
          </p>
        </div>

        <div className="ll-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A467A]">
            <span>Avg Quiz Score</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#24143D]">
            {s.averageScore || 0}%
          </p>
          <p className="text-xs text-[#5A467A] mt-1">Best score: {s.bestScore || 0}%</p>
        </div>

        <div className="ll-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A467A]">
            <span>Goals Completed</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#24143D]">
            {s.completedGoals || 0}
          </p>
          <p className="text-xs text-[#5A467A] mt-1">Out of {s.totalGoals || 0} total goals</p>
        </div>

        <div className="ll-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A467A]">
            <span>Weekly Active Days</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#24143D]">
            {s.weeklyActiveDays || 0}/7
          </p>
          <p className="text-xs text-[#5A467A] mt-1">Longest streak: {s.longestStreak || 0}d</p>
        </div>
      </div>

      {/* Subject-wise completion & Quiz performance */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="ll-card p-6">
          <h2 className="font-display font-bold text-lg text-[#24143D] mb-4">
            Subject-Wise Completion
          </h2>
          {subjects.length === 0 ? (
            <p className="text-sm text-[#5A467A] py-8 text-center">
              Add subjects and topics to track subject-wise completion.
            </p>
          ) : (
            <div className="space-y-4">
              {subjects.map((sub) => (
                <div key={sub._id}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-[#24143D]">{sub.name}</span>
                    <span className="text-xs font-bold text-[#5A467A]">
                      {sub.completedTopics}/{sub.totalTopics} ({sub.percentage}%)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#EFE8FA] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${sub.percentage}%`,
                        backgroundColor: sub.color || '#6941A5',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ll-card p-6">
          <h2 className="font-display font-bold text-lg text-[#24143D] mb-4">
            Recent Quiz Performance
          </h2>
          {quizTrend.length === 0 ? (
            <div className="py-10 text-center">
              <HelpCircle className="w-8 h-8 text-[#C9B4EE] mx-auto mb-2" />
              <p className="text-sm text-[#5A467A]">Complete quizzes to visualize your score trend.</p>
            </div>
          ) : (
            <div className="h-52 flex items-end justify-between gap-2 pt-4">
              {quizTrend.map((q) => (
                <div key={q.id} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-bold text-[#382451]">{q.percentage}%</span>
                  <div className="w-full max-w-[40px] flex-1 bg-[#F5F1FA] rounded-t-xl flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-xl bg-gradient-to-t from-[#6941A5] to-[#9A72D9] transition-all duration-500"
                      style={{ height: `${Math.max(6, q.percentage)}%` }}
                      title={`${q.title}: ${q.percentage}%`}
                    />
                  </div>
                  <span className="text-[10px] text-[#5A467A] truncate max-w-[54px]" title={q.subject}>
                    {q.subject.slice(0, 6)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 14-day Streak History Calendar */}
      <div className="ll-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#24143D]">
              14-Day Study Consistency
            </h2>
            <p className="text-xs text-[#5A467A]">
              Highlighted days represent at least one completed topic, goal, or quiz.
            </p>
          </div>
          <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full inline-flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" /> Current: {s.currentStreak || 0}d
          </span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
          {calendar.map((day) => (
            <div
              key={day.dateKey}
              title={`${day.dateKey}: ${day.count} activities`}
              className={`rounded-xl py-2.5 flex flex-col items-center border transition ${
                day.count >= 3
                  ? 'bg-[#24143D] border-[#24143D] text-white'
                  : day.active
                  ? 'bg-[#6941A5] border-[#6941A5] text-white'
                  : day.isToday
                  ? 'bg-[#F5F1FA] border-[#6941A5] text-[#24143D]'
                  : 'bg-[#F5F1FA] border-[#D6BFFF] text-[#8C7CA6]'
              }`}
            >
              <span className="text-[9px] font-semibold uppercase">{day.label[0]}</span>
              <span className="text-xs font-bold mt-0.5">{day.dayNumber}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
