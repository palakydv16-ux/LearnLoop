import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Clock,
  HelpCircle,
  History,
  Lock,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { LoopMascot } from '../components/LoopMascot';

const SUBJECT_FILTER_OPTIONS = [
  'All',
  'Data Structures',
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'Mathematics',
];

const EMPTY_QUESTION = () => ({
  question: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  explanation: '',
});

export function QuizzesPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [tab, setTab] = useState('library'); // 'library' | 'ai' | 'create' | 'history'
  const [quizzes, setQuizzes] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('');

  // AI Generator state
  const [aiConfigured, setAiConfigured] = useState(null);
  const [aiForm, setAiForm] = useState({
    subject: '',
    topic: '',
    difficulty: 'Medium',
    numQuestions: 5,
  });
  const [generating, setGenerating] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);
  const [savingAI, setSavingAI] = useState(false);

  // Custom Quiz creator state
  const [customForm, setCustomForm] = useState({
    title: '',
    description: '',
    subject: '',
    topic: '',
    difficulty: 'Medium',
    estimatedMinutes: 10,
    questions: [EMPTY_QUESTION()],
  });
  const [savingCustom, setSavingCustom] = useState(false);

  const loadQuizzes = async () => {
    try {
      const params = {};
      if (subjectFilter !== 'All') params.subject = subjectFilter;
      if (difficultyFilter) params.difficulty = difficultyFilter;
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get('/quizzes', { params });
      setQuizzes(data.data.quizzes || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const { data } = await api.get('/quizzes/history');
      setHistory(data.data.history || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, [subjectFilter, difficultyFilter]);

  useEffect(() => {
    if (tab === 'history') loadHistory();
    if (tab === 'ai' && aiConfigured === null) {
      api
        .get('/ai/status')
        .then(({ data }) => setAiConfigured(Boolean(data.data?.configured)))
        .catch(() => setAiConfigured(false));
    }
  }, [tab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadQuizzes();
  };

  const handleDeleteQuiz = async (quiz) => {
    if (!window.confirm(`Delete quiz "${quiz.title}"?`)) return;
    try {
      await api.delete(`/quizzes/${quiz._id}`);
      toast.success('Quiz deleted.');
      loadQuizzes();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleGenerateAI = async (e) => {
    e.preventDefault();
    if (!aiForm.subject.trim() || !aiForm.topic.trim()) {
      toast.error('Please enter both subject and topic.');
      return;
    }
    setGenerating(true);
    setAiPreview(null);
    try {
      const { data } = await api.post('/quizzes/generate', {
        ...aiForm,
        numQuestions: Number(aiForm.numQuestions),
      });
      setAiPreview(data.data.preview);
      toast.success('AI quiz generated! Review and save below.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveAIQuiz = async () => {
    if (!aiPreview) return;
    setSavingAI(true);
    try {
      const { data } = await api.post('/quizzes', { ...aiPreview, source: 'ai' });
      toast.success('Saved to your private quizzes!');
      setAiPreview(null);
      setAiForm({ subject: '', topic: '', difficulty: 'Medium', numQuestions: 5 });
      loadQuizzes();
      navigate(`/app/quizzes/${data.data.quiz._id}/attempt`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingAI(false);
    }
  };

  const updateCustomQuestion = (idx, patch) => {
    setCustomForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) => (i === idx ? { ...q, ...patch } : q)),
    }));
  };

  const updateCustomOption = (qIdx, oIdx, value) => {
    setCustomForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) =>
        i === qIdx
          ? { ...q, options: q.options.map((opt, j) => (j === oIdx ? value : opt)) }
          : q
      ),
    }));
  };

  const handleSaveCustomQuiz = async (e) => {
    e.preventDefault();
    setSavingCustom(true);
    try {
      await api.post('/quizzes', { ...customForm, source: 'custom' });
      toast.success('Custom quiz created!');
      setCustomForm({
        title: '',
        description: '',
        subject: '',
        topic: '',
        difficulty: 'Medium',
        estimatedMinutes: 10,
        questions: [EMPTY_QUESTION()],
      });
      setTab('library');
      loadQuizzes();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingCustom(false);
    }
  };

  const diffBadgeClass = (d) =>
    d === 'Easy'
      ? 'bg-emerald-50 text-emerald-700'
      : d === 'Hard'
      ? 'bg-rose-50 text-rose-700'
      : 'bg-amber-50 text-amber-700';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24143D]">
            Quiz Lab
          </h1>
          <p className="text-sm text-[#6B5A87] mt-1">
            Practice curated quizzes, generate new ones with Loop AI, or build your own.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#EAE1F7]">
        {[
          { key: 'library', label: 'Quiz Library', icon: BookOpen },
          { key: 'ai', label: 'AI Quiz Generator', icon: Sparkles },
          { key: 'create', label: 'Create Quiz', icon: Plus },
          { key: 'history', label: 'Attempt History', icon: History },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition -mb-px inline-flex items-center gap-2 ${
              tab === key
                ? 'border-[#6941A5] text-[#6941A5]'
                : 'border-transparent text-[#6B5A87] hover:text-[#24143D]'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: LIBRARY */}
      {tab === 'library' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quizzes by title, subject, or topic..."
                className="ll-input pl-10"
              />
            </form>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="ll-input md:w-52"
            >
              {SUBJECT_FILTER_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Subjects' : s}
                </option>
              ))}
            </select>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="ll-input md:w-44"
            >
              <option value="">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-[#EFE8FA] animate-pulse" />
              ))}
            </div>
          ) : quizzes.length === 0 ? (
            <div className="ll-card p-10 text-center">
              <HelpCircle className="w-10 h-10 text-[#6941A5] mx-auto mb-3" />
              <p className="font-display font-bold text-lg text-[#24143D]">No quizzes found</p>
              <p className="text-sm text-[#6B5A87] mt-1">
                Try clearing filters, or generate/create a custom quiz.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {quizzes.map((quiz) => (
                <div key={quiz._id} className="ll-card p-5 flex flex-col justify-between hover:-translate-y-0.5 transition">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${diffBadgeClass(quiz.difficulty)}`}>
                        {quiz.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F5F1FA] text-[#6941A5]">
                        {quiz.source === 'ai' ? (
                          <>
                            <Sparkles className="w-3 h-3" /> AI Private
                          </>
                        ) : quiz.source === 'custom' ? (
                          <>
                            <Lock className="w-3 h-3" /> My Quiz
                          </>
                        ) : (
                          'Library'
                        )}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-base text-[#24143D] leading-snug">
                      {quiz.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#6941A5]">
                      {quiz.subject} · {quiz.topic}
                    </p>
                    {quiz.description && (
                      <p className="mt-2 text-xs text-[#6B5A87] line-clamp-2">{quiz.description}</p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#EFE8FA] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-xs text-[#73638D]">
                      <span>{quiz.questionCount} Qs</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {quiz.estimatedMinutes}m
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {quiz.isOwner && (
                        <button
                          type="button"
                          onClick={() => handleDeleteQuiz(quiz)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50"
                          title="Delete quiz"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <Link
                        to={`/app/quizzes/${quiz._id}/attempt`}
                        className="ll-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" /> Start
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI QUIZ GENERATOR */}
      {tab === 'ai' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 ll-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <LoopMascot size={64} state={generating ? 'thinking' : 'idle'} showShadow={false} />
              <div>
                <h2 className="font-display font-bold text-lg text-[#24143D]">Generate with Loop AI</h2>
                <p className="text-xs text-[#6B5A87]">Private by default · powered by Gemini</p>
              </div>
            </div>

            {aiConfigured === false && (
              <div className="mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex gap-2 text-xs text-amber-900">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Gemini API key is not configured yet. Add <code>GEMINI_API_KEY</code> in{' '}
                  <code>server/.env</code> and restart the backend to enable live AI quiz generation.
                </span>
              </div>
            )}

            <form onSubmit={handleGenerateAI} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#24143D] mb-1">Subject</label>
                <input
                  type="text"
                  value={aiForm.subject}
                  onChange={(e) => setAiForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="e.g., Operating Systems"
                  className="ll-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#24143D] mb-1">Topic</label>
                <input
                  type="text"
                  value={aiForm.topic}
                  onChange={(e) => setAiForm((f) => ({ ...f, topic: e.target.value }))}
                  placeholder="e.g., Virtual Memory & Paging"
                  className="ll-input"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1">Difficulty</label>
                  <select
                    value={aiForm.difficulty}
                    onChange={(e) => setAiForm((f) => ({ ...f, difficulty: e.target.value }))}
                    className="ll-input"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#24143D] mb-1">Questions</label>
                  <select
                    value={aiForm.numQuestions}
                    onChange={(e) => setAiForm((f) => ({ ...f, numQuestions: Number(e.target.value) }))}
                    className="ll-input"
                  >
                    <option value={5}>5 Questions</option>
                    <option value={10}>10 Questions</option>
                    <option value={15}>15 Questions</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={generating}
                className="w-full ll-btn-primary py-3 text-sm inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {generating ? 'Generating Quiz...' : 'Generate AI Quiz'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 ll-card p-6">
            {!aiPreview ? (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center text-[#73638D]">
                <Sparkles className="w-10 h-10 text-[#C9B4EE] mb-3" />
                <p className="font-display font-bold text-[#24143D]">Quiz Preview Area</p>
                <p className="text-xs max-w-sm mt-1">
                  Configure your subject, topic, difficulty, and length to preview validated MCQs before saving them privately.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE8FA]">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#24143D]">{aiPreview.title}</h3>
                    <p className="text-xs text-[#6B5A87]">
                      {aiPreview.subject} · {aiPreview.topic} · {aiPreview.difficulty} · {aiPreview.questions.length} Qs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveAIQuiz}
                    disabled={savingAI}
                    className="ll-btn-primary px-5 py-2.5 text-xs"
                  >
                    {savingAI ? 'Saving...' : 'Save & Start Quiz'}
                  </button>
                </div>

                <div className="mt-4 space-y-4 max-h-[460px] overflow-y-auto pr-1">
                  {aiPreview.questions.map((q, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-[#FAF8FD] border border-[#EFE8FA]">
                      <p className="text-sm font-semibold text-[#24143D]">
                        {idx + 1}. {q.question}
                      </p>
                      <ul className="mt-2.5 grid sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => (
                          <li
                            key={oIdx}
                            className={`text-xs px-3 py-2 rounded-lg border ${
                              oIdx === q.correctIndex
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold'
                                : 'bg-white border-[#EAE1F7] text-[#4E3B6E]'
                            }`}
                          >
                            {opt}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 text-[11px] text-[#6B5A87]">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CREATE CUSTOM QUIZ */}
      {tab === 'create' && (
        <form onSubmit={handleSaveCustomQuiz} className="ll-card p-6 space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-[#24143D] mb-1">Quiz Title</label>
              <input
                type="text"
                value={customForm.title}
                onChange={(e) => setCustomForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g., Sorting Algorithms Revision"
                className="ll-input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#24143D] mb-1">Subject</label>
              <input
                type="text"
                value={customForm.subject}
                onChange={(e) => setCustomForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder="e.g., Data Structures"
                className="ll-input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#24143D] mb-1">Topic</label>
              <input
                type="text"
                value={customForm.topic}
                onChange={(e) => setCustomForm((f) => ({ ...f, topic: e.target.value }))}
                placeholder="e.g., Merge & Quick Sort"
                className="ll-input"
                required
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-[#24143D] mb-1">Difficulty</label>
              <select
                value={customForm.difficulty}
                onChange={(e) => setCustomForm((f) => ({ ...f, difficulty: e.target.value }))}
                className="ll-input"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-[#24143D] mb-1">Est. Minutes</label>
              <input
                type="number"
                min={1}
                max={180}
                value={customForm.estimatedMinutes}
                onChange={(e) => setCustomForm((f) => ({ ...f, estimatedMinutes: Number(e.target.value) }))}
                className="ll-input"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-sm font-semibold text-[#24143D] mb-1">Description</label>
              <input
                type="text"
                value={customForm.description}
                onChange={(e) => setCustomForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Optional note"
                className="ll-input"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#24143D]">
                Questions ({customForm.questions.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setCustomForm((f) => ({ ...f, questions: [...f.questions, EMPTY_QUESTION()] }))
                }
                className="px-4 py-2 rounded-xl bg-[#F5F1FA] text-[#6941A5] text-xs font-bold hover:bg-[#EAE0FA] inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Question
              </button>
            </div>

            {customForm.questions.map((q, qIdx) => (
              <div key={qIdx} className="p-4 rounded-2xl bg-[#FAF8FD] border border-[#EAE1F7] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6941A5]">Question {qIdx + 1}</span>
                  {customForm.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCustomForm((f) => ({
                          ...f,
                          questions: f.questions.filter((_, i) => i !== qIdx),
                        }))
                      }
                      className="text-rose-500 text-xs font-semibold hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => updateCustomQuestion(qIdx, { question: e.target.value })}
                  placeholder="Enter your question prompt..."
                  className="ll-input"
                  required
                />

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correctIndex === oIdx}
                        onChange={() => updateCustomQuestion(qIdx, { correctIndex: oIdx })}
                        className="accent-[#6941A5] shrink-0"
                        title="Mark as correct answer"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateCustomOption(qIdx, oIdx, e.target.value)}
                        placeholder={`Option ${oIdx + 1}`}
                        className="ll-input"
                        required
                      />
                    </div>
                  ))}
                </div>

                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => updateCustomQuestion(qIdx, { explanation: e.target.value })}
                  placeholder="Short explanation for the correct answer (optional)"
                  className="ll-input"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingCustom} className="ll-btn-primary px-7 py-3 text-sm">
              {savingCustom ? 'Saving Quiz...' : 'Save Private Quiz'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: ATTEMPT HISTORY */}
      {tab === 'history' && (
        <div className="ll-card overflow-hidden">
          {history.length === 0 ? (
            <div className="p-10 text-center">
              <History className="w-10 h-10 text-[#C9B4EE] mx-auto mb-3" />
              <p className="font-display font-bold text-[#24143D]">No quiz attempts yet</p>
              <p className="text-xs text-[#6B5A87] mt-1">Complete a quiz from the library to track your scores here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F5F1FA] text-xs font-bold uppercase text-[#5A467A]">
                  <tr>
                    <th className="px-5 py-3.5">Quiz</th>
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5">Score</th>
                    <th className="px-5 py-3.5">Completed</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EBF9]">
                  {history.map((h) => (
                    <tr key={h._id} className="hover:bg-[#FAF8FD]">
                      <td className="px-5 py-3.5 font-semibold text-[#24143D]">{h.quizTitle}</td>
                      <td className="px-5 py-3.5 text-[#6B5A87]">{h.subject}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            h.percentage >= 80
                              ? 'bg-emerald-50 text-emerald-700'
                              : h.percentage >= 50
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {h.score}/{h.totalQuestions} ({h.percentage}%)
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#73638D]">
                        {new Date(h.completedAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/app/quizzes/results/${h._id}`}
                          className="text-xs font-bold text-[#6941A5] hover:underline"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
