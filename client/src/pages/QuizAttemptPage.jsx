import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingScreen } from '../components/LoadingScreen';

export function QuizAttemptPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // questionId -> selectedIndex
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const timerMinutes = Number(searchParams.get('timer')) || 0;
  const totalLimitSec = timerMinutes > 0 ? timerMinutes * 60 : 0;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    api
      .get(`/quizzes/${id}`)
      .then(({ data }) => setQuiz(data.data.quiz))
      .catch((err) => {
        toast.error(getErrorMessage(err));
        navigate('/app/quizzes');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    if (!quiz) return;
    timerRef.current = setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [quiz]);

  if (loading) return <LoadingScreen label="Preparing your quiz..." />;
  if (!quiz) return null;

  const question = quiz.questions[currentIdx];
  const total = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(((currentIdx + 1) / total) * 100);

  const displaySec = totalLimitSec > 0 ? Math.max(0, totalLimitSec - secondsElapsed) : secondsElapsed;
  const mins = String(Math.floor(displaySec / 60)).padStart(2, '0');
  const secs = String(displaySec % 60).padStart(2, '0');

  const selectOption = (oIdx) => {
    setAnswers((prev) => ({ ...prev, [question._id]: oIdx }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    clearInterval(timerRef.current);
    try {
      const payload = {
        answers: quiz.questions.map((q) => ({
          questionId: q._id,
          selectedIndex: answers[q._id] !== undefined ? answers[q._id] : -1,
        })),
        durationSeconds: secondsElapsed,
      };
      const { data } = await api.post(`/quizzes/${quiz._id}/submit`, payload);
      refreshUser();
      if (data.data?.newlyUnlocked?.length) {
        toast.success(`Badge unlocked: ${data.data.newlyUnlocked[0].title}!`);
      }
      navigate(`/app/quizzes/results/${data.data.resultId}`, {
        state: { justSubmitted: true, newlyUnlocked: data.data.newlyUnlocked || [] },
        replace: true,
      });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header bar */}
      <div className="ll-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#6941A5] uppercase tracking-wider">
            {quiz.subject} · {quiz.difficulty}
          </p>
          <h1 className="font-display font-extrabold text-lg sm:text-xl text-[#24143D]">
            {quiz.title}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F1FA] text-[#382451] text-sm font-bold">
            <Clock className="w-4 h-4 text-[#6941A5]" /> {mins}:{secs}
          </div>
          <span className="text-xs font-semibold text-[#5A467A]">
            {answeredCount}/{total} answered
          </span>
        </div>
      </div>

      {/* Progress indicator */}
      <div>
        <div className="flex justify-between text-xs font-semibold text-[#5A467A] mb-1.5">
          <span>
            Question {currentIdx + 1} of {total}
          </span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-[#D6BFFF] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6941A5] to-[#523087] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <motion.div
        key={question._id}
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.22 }}
        className="ll-card p-6 sm:p-8"
      >
        <h2 className="font-display text-lg sm:text-xl font-bold text-[#24143D] leading-snug">
          {question.question}
        </h2>

        <div className="mt-6 space-y-3">
          {question.options.map((opt, oIdx) => {
            const isSelected = answers[question._id] === oIdx;
            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => selectOption(oIdx)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition flex items-center gap-3.5 ${
                  isSelected
                    ? 'border-[#6941A5] bg-[#F5F1FA] text-[#24143D]'
                    : 'border-[#D6BFFF] bg-white hover:border-[#D6BFFF] text-[#382451]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSelected ? 'bg-[#6941A5] text-white' : 'bg-[#F5F1FA] text-[#6941A5]'
                  }`}
                >
                  {String.fromCharCode(65 + oIdx)}
                </span>
                <span className="text-sm font-medium flex-1">{opt}</span>
                {isSelected && <CheckCircle2 className="w-5 h-5 text-[#6941A5] shrink-0" />}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Navigation buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          disabled={currentIdx === 0}
          className="px-5 py-2.5 rounded-xl border border-[#DFD4F0] bg-white text-sm font-semibold text-[#382451] disabled:opacity-40 inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>

        {/* Question jump dots */}
        <div className="flex flex-wrap gap-1.5">
          {quiz.questions.map((q, i) => (
            <button
              key={q._id}
              type="button"
              onClick={() => setCurrentIdx(i)}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                i === currentIdx
                  ? 'bg-[#24143D] text-white'
                  : answers[q._id] !== undefined
                  ? 'bg-[#6941A5] text-white'
                  : 'bg-[#D6BFFF] text-[#5A467A]'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {currentIdx < total - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIdx((i) => Math.min(total - 1, i + 1))}
            className="ll-btn-primary px-6 py-2.5 text-sm inline-flex items-center gap-2"
          >
            Next <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="ll-btn-primary px-6 py-2.5 text-sm inline-flex items-center gap-2"
          >
            Submit Quiz <Send className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24143D]/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-[#EAE1F7]">
            <h3 className="font-display text-xl font-extrabold text-[#24143D]">
              Submit your quiz?
            </h3>
            <p className="mt-2 text-sm text-[#5A467A]">
              You have answered <strong>{answeredCount}</strong> out of <strong>{total}</strong>{' '}
              questions. Your score will be calculated securely on the server.
            </p>
            {answeredCount < total && (
              <p className="mt-2 text-xs font-semibold text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                Note: {total - answeredCount} unanswered question(s) will be marked incorrect.
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#DFD4F0] text-sm font-semibold"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="ll-btn-primary px-6 py-2.5 text-sm"
              >
                {submitting ? 'Grading...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
