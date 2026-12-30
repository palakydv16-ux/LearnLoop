import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, RotateCcw, Trophy, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { LoadingScreen } from '../components/LoadingScreen';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { LoopMascot } from '../components/LoopMascot';

export function QuizResultPage() {
  const { resultId } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    api
      .get(`/quizzes/results/${resultId}`)
      .then(({ data }) => {
        setResult(data.data.result);
        if (
          location.state?.justSubmitted &&
          (data.data.result.percentage >= 80 || location.state?.newlyUnlocked?.length)
        ) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 1800);
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [resultId]);

  if (loading) return <LoadingScreen label="Loading quiz results..." />;
  if (!result) {
    return (
      <div className="ll-card p-10 text-center">
        <p className="text-sm text-[#6B5A87]">Result not found.</p>
        <Link to="/app/quizzes" className="mt-4 inline-flex ll-btn-primary px-5 py-2.5 text-sm">
          Back to Quizzes
        </Link>
      </div>
    );
  }

  const mins = Math.floor((result.durationSeconds || 0) / 60);
  const secs = (result.durationSeconds || 0) % 60;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ConfettiBurst show={showConfetti} />

      <div className="flex items-center justify-between">
        <Link
          to="/app/quizzes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6941A5] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Quiz Lab
        </Link>
      </div>

      {/* Score summary banner */}
      <div className="rounded-3xl ll-sidebar-gradient text-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-xs font-bold text-[#D6BFFF] mb-3">
            <Trophy className="w-3.5 h-3.5" /> Quiz Complete
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">{result.quizTitle}</h1>
          <p className="text-sm text-[#D6BFFF] mt-1">
            {result.subject} · {result.difficulty}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-4">
            <div className="px-4 py-2.5 rounded-2xl bg-white/12">
              <p className="text-xs text-[#D6BFFF]">Score</p>
              <p className="font-display text-2xl font-extrabold">
                {result.score}/{result.totalQuestions}
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/12">
              <p className="text-xs text-[#D6BFFF]">Accuracy</p>
              <p className="font-display text-2xl font-extrabold">{result.percentage}%</p>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/12">
              <p className="text-xs text-[#D6BFFF]">Time</p>
              <p className="font-display text-2xl font-extrabold inline-flex items-center gap-1">
                <Clock className="w-4 h-4 text-[#D6BFFF]" /> {mins}m {secs}s
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 justify-center md:justify-start">
            <Link
              to={`/app/quizzes/${result.quiz}/attempt`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#24143D] text-xs font-bold hover:bg-[#F5F1FA]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
            </Link>
            <Link
              to="/app/achievements"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/12 border border-white/20 text-white text-xs font-semibold hover:bg-white/20"
            >
              View Achievements
            </Link>
          </div>
        </div>

        <LoopMascot
          size={130}
          state={result.percentage >= 80 ? 'celebrate' : 'happy'}
          showShadow={false}
        />
      </div>

      {/* Detailed Answer Review */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-[#24143D]">Answer Review</h2>
        {(result.review || []).map((item) => (
          <div key={item.number} className="ll-card p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm sm:text-base font-bold text-[#24143D]">
                {item.number}. {item.question}
              </h3>
              {item.isCorrect ? (
                <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                </span>
              ) : (
                <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
                  <XCircle className="w-3.5 h-3.5" /> Incorrect
                </span>
              )}
            </div>

            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              {item.options.map((opt, idx) => {
                const isCorrect = idx === item.correctIndex;
                const isPicked = idx === item.selectedIndex;
                let cls = 'bg-[#FAF8FD] border-[#EFE8FA] text-[#4E3B6E]';
                if (isCorrect) cls = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold';
                else if (isPicked && !isCorrect) cls = 'bg-rose-50 border-rose-300 text-rose-900 font-semibold';
                return (
                  <div key={idx} className={`p-3 rounded-xl border text-xs ${cls}`}>
                    <span className="font-bold mr-1.5">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                    {isCorrect && <span className="ml-2 text-[10px] uppercase font-bold">(Answer)</span>}
                    {isPicked && !isCorrect && <span className="ml-2 text-[10px] uppercase font-bold">(Your pick)</span>}
                  </div>
                );
              })}
            </div>

            {item.explanation && (
              <p className="mt-3 text-xs text-[#5A467A] bg-[#F5F1FA] p-3 rounded-xl">
                <strong className="text-[#24143D]">Explanation:</strong> {item.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
