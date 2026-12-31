import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  ClipboardCheck,
  Clock,
  Code2,
  FileText,
  FileUp,
  Info,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage, isPreviewActive } from '../services/api';
import { RichTextEditor } from '../components/RichTextEditor';
import { CodeEditor } from '../components/CodeEditor';
import { GuestSignupModal } from '../components/GuestSignupModal';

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

export function AssessmentsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preview = isPreviewActive();

  const [category, setCategory] = useState('mcq'); // 'mcq' | 'descriptive' | 'coding'
  const [aiConfigured, setAiConfigured] = useState(null);
  const [signupModal, setSignupModal] = useState({ open: false, description: undefined });

  const openSignupPrompt = (description) => {
    setSignupModal({ open: true, description });
  };

  // === MCQ PRACTICE ===
  const [quizzes, setQuizzes] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [mcqMode, setMcqMode] = useState('library'); // 'library' | 'generate' | 'create'
  const [mcqForm, setMcqForm] = useState({
    subject: '',
    topic: '',
    difficulty: 'Medium',
    numQuestions: 10,
    customCount: 8,
    timerMinutes: 15,
  });
  const [generatingMcq, setGeneratingMcq] = useState(false);
  const [mcqPreview, setMcqPreview] = useState(null);
  const [savingMcq, setSavingMcq] = useState(false);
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

  // === DESCRIPTIVE ASSESSMENT ===
  const [descAssessments, setDescAssessments] = useState([]);
  const [descConfig, setDescConfig] = useState({
    subject: '',
    topic: '',
    difficulty: 'Medium',
    marksPerQuestion: 5,
    count: 3,
  });
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [activeDesc, setActiveDesc] = useState(null);
  const [descSubMethod, setDescSubMethod] = useState('rich_text'); // 'rich_text' | 'pdf_upload'
  const [descAnswers, setDescAnswers] = useState({}); // questionId -> { html, text }
  const [pdfFile, setPdfFile] = useState(null);
  const [submittingDesc, setSubmittingDesc] = useState(false);

  // === CODING ASSESSMENT ===
  const [codingAssessments, setCodingAssessments] = useState([]);
  const [codingConfig, setCodingConfig] = useState({
    subject: 'Data Structures & Algorithms',
    topic: '',
    language: 'python',
    difficulty: 'Medium',
    count: 2,
  });
  const [generatingCoding, setGeneratingCoding] = useState(false);
  const [activeCoding, setActiveCoding] = useState(null);
  const [activeProblemIdx, setActiveProblemIdx] = useState(0);
  const [codeMap, setCodeMap] = useState({}); // questionId -> code
  const [submittingCoding, setSubmittingCoding] = useState(false);

  const loadQuizzes = async () => {
    setLoadingQuizzes(true);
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
      setLoadingQuizzes(false);
    }
  };

  const loadAssessments = async (type) => {
    try {
      const { data } = await api.get('/assessments', { params: { type } });
      const list = data.data.assessments || [];
      if (type === 'descriptive') {
        setDescAssessments(list);
        if (!activeDesc && list.length) setActiveDesc(list[0]);
      } else {
        setCodingAssessments(list);
        if (!activeCoding && list.length) {
          setActiveCoding(list[0]);
          const init = {};
          (list[0].codingQuestions || []).forEach((q) => {
            init[q._id] = q.starterCode || '';
          });
          setCodeMap(init);
        }
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, [subjectFilter, difficultyFilter]);

  useEffect(() => {
    api
      .get('/ai/status')
      .then(({ data }) => setAiConfigured(Boolean(data.data?.configured)))
      .catch(() => setAiConfigured(false));
  }, []);

  useEffect(() => {
    if (category === 'descriptive') loadAssessments('descriptive');
    if (category === 'coding') loadAssessments('coding');
  }, [category]);

  const handleGenerateMcq = async (e) => {
    e.preventDefault();
    const count = mcqForm.numQuestions === 'custom' ? Number(mcqForm.customCount) : Number(mcqForm.numQuestions);
    if (!mcqForm.subject.trim() || !mcqForm.topic.trim()) {
      return toast.error('Please enter both subject and topic.');
    }
    if (!Number.isInteger(count) || count < 1 || count > 30) {
      return toast.error('Custom question count must be between 1 and 30.');
    }
    setGeneratingMcq(true);
    setMcqPreview(null);
    try {
      const { data } = await api.post('/quizzes/generate', {
        subject: mcqForm.subject.trim(),
        topic: mcqForm.topic.trim(),
        difficulty: mcqForm.difficulty,
        numQuestions: count,
      });
      setMcqPreview({ ...data.data.preview, estimatedMinutes: Number(mcqForm.timerMinutes) || 15 });
      toast.success(`Generated ${data.data.preview.questions.length} MCQs.`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGeneratingMcq(false);
    }
  };

  const handleSaveMcqPreview = async () => {
    if (!mcqPreview) return;
    setSavingMcq(true);
    try {
      const { data } = await api.post('/quizzes', { ...mcqPreview, source: 'ai' });
      toast.success('MCQ assessment saved.');
      setMcqPreview(null);
      loadQuizzes();
      navigate(`/app/quizzes/${data.data.quiz._id}/attempt?timer=${mcqPreview.estimatedMinutes || 15}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingMcq(false);
    }
  };

  const handleSaveCustom = async (e) => {
    e.preventDefault();
    setSavingCustom(true);
    try {
      await api.post('/quizzes', { ...customForm, source: 'custom' });
      toast.success('Custom MCQ set saved.');
      setCustomForm({
        title: '',
        description: '',
        subject: '',
        topic: '',
        difficulty: 'Medium',
        estimatedMinutes: 10,
        questions: [EMPTY_QUESTION()],
      });
      setMcqMode('library');
      loadQuizzes();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingCustom(false);
    }
  };

  const handleDeleteQuiz = async (quiz) => {
    if (!window.confirm(`Delete "${quiz.title}"?`)) return;
    try {
      await api.delete(`/quizzes/${quiz._id}`);
      toast.success('Deleted.');
      loadQuizzes();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleGenerateDescriptive = async (e) => {
    e.preventDefault();
    if (preview) {
      openSignupPrompt(
        'Create your free LearnLoop account to generate university-style descriptive assessments with rubric-based AI evaluation.'
      );
      return;
    }
    if (!descConfig.subject.trim() || !descConfig.topic.trim()) {
      return toast.error('Subject and topic are required.');
    }
    setGeneratingDesc(true);
    try {
      const { data } = await api.post('/assessments/descriptive/generate', {
        ...descConfig,
        marksPerQuestion: Number(descConfig.marksPerQuestion),
        count: Number(descConfig.count),
      });
      const created = data.data.assessment;
      setDescAssessments((prev) => [created, ...prev]);
      setActiveDesc(created);
      setDescAnswers({});
      toast.success('Descriptive assessment ready.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGeneratingDesc(false);
    }
  };

  const handleSubmitDescriptive = async () => {
    if (!activeDesc) return;
    if (preview) {
      openSignupPrompt(
        'Create your free LearnLoop account to submit typed or PDF answers for rubric-based AI grading and downloadable PDF reports.'
      );
      return;
    }
    setSubmittingDesc(true);
    try {
      if (descSubMethod === 'pdf_upload') {
        if (!pdfFile) {
          setSubmittingDesc(false);
          return toast.error('Please attach a PDF answer sheet first.');
        }
        const fd = new FormData();
        fd.append('pdf', pdfFile);
        const { data } = await api.post(`/assessments/descriptive/${activeDesc._id}/submit-pdf`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message);
        navigate(`/app/assessment-history/${data.data.submission._id}`);
      } else {
        const answers = (activeDesc.descriptiveQuestions || []).map((q) => ({
          questionId: q._id,
          html: descAnswers[q._id]?.html || '',
          text: descAnswers[q._id]?.text || '',
        }));
        const hasAny = answers.some((a) => a.text.trim().length > 0);
        if (!hasAny) {
          setSubmittingDesc(false);
          return toast.error('Write at least one answer before submitting.');
        }
        const { data } = await api.post(`/assessments/descriptive/${activeDesc._id}/submit`, {
          answers,
        });
        toast.success(data.message);
        navigate(`/app/assessment-history/${data.data.submission._id}`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingDesc(false);
    }
  };

  const handleGenerateCoding = async (e) => {
    e.preventDefault();
    if (preview) {
      openSignupPrompt(
        'Create your free LearnLoop account to generate custom coding assessments and get detailed AI code reviews.'
      );
      return;
    }
    if (!codingConfig.topic.trim()) return toast.error('Please enter a coding topic.');
    setGeneratingCoding(true);
    try {
      const { data } = await api.post('/assessments/coding/generate', {
        ...codingConfig,
        count: Number(codingConfig.count),
      });
      const created = data.data.assessment;
      setCodingAssessments((prev) => [created, ...prev]);
      setActiveCoding(created);
      setActiveProblemIdx(0);
      const init = {};
      (created.codingQuestions || []).forEach((q) => {
        init[q._id] = q.starterCode || '';
      });
      setCodeMap(init);
      toast.success('Coding assessment ready.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGeneratingCoding(false);
    }
  };

  const handleSubmitCoding = async () => {
    if (!activeCoding) return;
    if (preview) {
      openSignupPrompt(
        'Create your free LearnLoop account to submit solutions for static AI code review, complexity analysis, and saved reports.'
      );
      return;
    }
    setSubmittingCoding(true);
    try {
      const submissions = (activeCoding.codingQuestions || []).map((q) => ({
        questionId: q._id,
        code: codeMap[q._id] || '',
      }));
      const { data } = await api.post(`/assessments/coding/${activeCoding._id}/submit`, {
        language: codingConfig.language,
        submissions,
      });
      toast.success(data.message);
      navigate(`/app/assessment-history/${data.data.submission._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingCoding(false);
    }
  };

  const diffClass = (d) =>
    d === 'Easy'
      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
      : d === 'Hard'
      ? 'bg-rose-50 text-rose-700 border border-rose-200'
      : 'bg-amber-50 text-amber-800 border border-amber-200';

  const currentProblem = activeCoding?.codingQuestions?.[activeProblemIdx] || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6941A5]">
            Evaluation Suite
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#24143D]">
            Assessment & Practice Centre
          </h1>
          <p className="text-sm text-[#5A467A] mt-1">
            Practice objective MCQs, university descriptive questions, and coding reviews with structured reports.
          </p>
        </div>
        <Link
          to="/app/assessment-history"
          className="ll-btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          View Assessment History
        </Link>
      </div>

      {/* Category Switcher */}
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          {
            key: 'mcq',
            label: 'MCQ Practice',
            sub: 'Objective sets · Configurable timer',
            icon: ClipboardCheck,
          },
          {
            key: 'descriptive',
            label: 'Descriptive Assessment',
            sub: '2 / 5 / 7 / 10 marks · Text or PDF',
            icon: FileText,
          },
          {
            key: 'coding',
            label: 'Coding Assessment',
            sub: 'C++ · Python · Java · JS review',
            icon: Code2,
          },
        ].map(({ key, label, sub, icon: Icon }) => {
          const active = category === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`text-left p-4 rounded-xl border transition flex items-start gap-3.5 ${
                active
                  ? 'll-sidebar-gradient border-[#24143D] text-white shadow-md'
                  : 'bg-white border-[#EAE1F7] text-[#24143D] hover:border-[#6941A5] hover:bg-[#FAF7FE]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? 'bg-white/15 text-[#D6BFFF]' : 'bg-[#EFE8FA] text-[#6941A5]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-bold text-sm">{label}</p>
                <p className={`text-xs mt-0.5 ${active ? 'text-white/70' : 'text-[#5A467A]'}`}>{sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Global honest AI status notice when unconfigured */}
      {aiConfigured === false && category !== 'mcq' && (
        <div className="p-3.5 rounded-xl bg-[#FDF8EE] border border-[#EBDAB0] flex items-start gap-2.5 text-xs text-[#5E4819]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            {preview
              ? 'Guest Demo Mode: Live Gemini question generation & evaluation require GEMINI_API_KEY on the server. Showing sample assessments in this session.'
              : 'Gemini API is not configured on the server yet. Add GEMINI_API_KEY in server/.env to generate and evaluate live assessments.'}
          </span>
        </div>
      )}

      {/* ================= CATEGORY A: MCQ PRACTICE ================= */}
      {category === 'mcq' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-[#EAE1F7]">
            {[
              { key: 'library', label: 'Question Library', icon: BookOpen },
              { key: 'generate', label: 'Generate Custom Set', icon: Sparkles },
              { key: 'create', label: 'Author Quiz', icon: Plus },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setMcqMode(key)}
                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 -mb-px inline-flex items-center gap-1.5 transition ${
                  mcqMode === key
                    ? 'border-[#24143D] text-[#24143D]'
                    : 'border-transparent text-[#5A467A] hover:text-[#24143D]'
                }`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {mcqMode === 'library' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    loadQuizzes();
                  }}
                  className="relative flex-1 min-w-0"
                >
                  <Search className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by title, subject, or topic..."
                    className="ll-input pl-10"
                  />
                </form>
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="ll-input md:w-52 shrink-0"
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
                  className="ll-input md:w-44 shrink-0"
                >
                  <option value="">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              {loadingQuizzes ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => <div key={i} className="h-44 rounded-xl bg-[#EFE8FA] animate-pulse" />)}
                </div>
              ) : quizzes.length === 0 ? (
                <div className="ll-card p-10 text-center">
                  <p className="font-semibold text-[#24143D]">No MCQ sets match your filter.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {quizzes.map((quiz) => (
                    <div key={quiz._id} className="ll-card p-5 flex flex-col justify-between hover:border-[#D6BFFF] transition">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className={`ll-badge ${diffClass(quiz.difficulty)}`}>{quiz.difficulty}</span>
                          <span className="text-[11px] font-medium text-[#5A467A]">
                            {quiz.source === 'ai' ? 'AI Set' : quiz.source === 'custom' ? 'Private' : 'Library'}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-sm sm:text-base text-[#24143D] leading-snug">
                          {quiz.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#6941A5]">
                          {quiz.subject} · {quiz.topic}
                        </p>
                        {quiz.description && (
                          <p className="mt-2 text-xs text-[#5A467A] line-clamp-2">{quiz.description}</p>
                        )}
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-[#EFE8FA] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 text-xs text-[#5A467A]">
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
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                          <Link
                            to={`/app/quizzes/${quiz._id}/attempt?timer=${quiz.estimatedMinutes || 10}`}
                            className="ll-btn-primary px-3.5 py-1.5 text-xs inline-flex items-center gap-1"
                          >
                            <Play className="w-3 h-3" /> Start
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {mcqMode === 'generate' && (
            <div className="grid lg:grid-cols-12 gap-5">
              <form onSubmit={handleGenerateMcq} className="lg:col-span-5 ll-card p-6 space-y-4">
                <h2 className="font-display font-bold text-base text-[#24143D]">
                  Configure AI MCQ Assessment
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Subject</label>
                  <input
                    type="text"
                    value={mcqForm.subject}
                    onChange={(e) => setMcqForm((f) => ({ ...f, subject: e.target.value }))}
                    placeholder="e.g., Operating Systems"
                    className="ll-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Topic</label>
                  <input
                    type="text"
                    value={mcqForm.topic}
                    onChange={(e) => setMcqForm((f) => ({ ...f, topic: e.target.value }))}
                    placeholder="e.g., Deadlocks & Virtual Memory"
                    className="ll-input"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#382451] mb-1">Difficulty</label>
                    <select
                      value={mcqForm.difficulty}
                      onChange={(e) => setMcqForm((f) => ({ ...f, difficulty: e.target.value }))}
                      className="ll-input"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#382451] mb-1">Timer (minutes)</label>
                    <select
                      value={mcqForm.timerMinutes}
                      onChange={(e) => setMcqForm((f) => ({ ...f, timerMinutes: Number(e.target.value) }))}
                      className="ll-input"
                    >
                      <option value={10}>10 min</option>
                      <option value={15}>15 min</option>
                      <option value={20}>20 min</option>
                      <option value={30}>30 min</option>
                      <option value={45}>45 min</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1.5">
                    Number of Questions
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[5, 10, 15, 20, 'custom'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMcqForm((f) => ({ ...f, numQuestions: opt }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                          mcqForm.numQuestions === opt
                            ? 'bg-[#24143D] border-[#24143D] text-white'
                            : 'bg-white border-[#DFD4F0] text-[#382451] hover:border-[#6941A5]'
                        }`}
                      >
                        {opt === 'custom' ? 'Custom' : opt}
                      </button>
                    ))}
                  </div>
                  {mcqForm.numQuestions === 'custom' && (
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={mcqForm.customCount}
                      onChange={(e) => setMcqForm((f) => ({ ...f, customCount: e.target.value }))}
                      className="ll-input mt-2.5 w-32"
                      placeholder="1–30"
                    />
                  )}
                </div>
                <button type="submit" disabled={generatingMcq} className="w-full ll-btn-primary py-2.5 text-sm inline-flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  {generatingMcq ? 'Generating...' : 'Generate Assessment'}
                </button>
              </form>

              <div className="lg:col-span-7 ll-card p-6">
                {!mcqPreview ? (
                  <div className="min-h-[260px] flex flex-col items-center justify-center text-center text-[#5A467A]">
                    <ClipboardCheck className="w-9 h-9 text-[#C2ADE8] mb-2" />
                    <p className="font-semibold text-[#24143D]">Question Preview</p>
                    <p className="text-xs max-w-sm mt-1">
                      Generated MCQs appear here for review before saving to your private assessment library.
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFE8FA]">
                      <div>
                        <h3 className="font-display font-bold text-base text-[#24143D]">{mcqPreview.title}</h3>
                        <p className="text-xs text-[#5A467A]">
                          {mcqPreview.questions.length} Qs · {mcqPreview.difficulty} · {mcqPreview.estimatedMinutes} min timer
                        </p>
                      </div>
                      <button type="button" onClick={handleSaveMcqPreview} disabled={savingMcq} className="ll-btn-primary px-4 py-2 text-xs">
                        {savingMcq ? 'Saving...' : 'Save & Start Assessment'}
                      </button>
                    </div>
                    <div className="mt-4 space-y-3 max-h-96 overflow-y-auto pr-1">
                      {mcqPreview.questions.map((q, i) => (
                        <div key={i} className="p-3.5 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7]">
                          <p className="text-xs font-semibold text-[#24143D]">{i + 1}. {q.question}</p>
                          <p className="mt-1.5 text-[11px] text-[#5A467A]">Answer: {q.options[q.correctIndex]}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {mcqMode === 'create' && (
            <form onSubmit={handleSaveCustom} className="ll-card p-6 space-y-5">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Title</label>
                  <input type="text" value={customForm.title} onChange={(e) => setCustomForm((f) => ({ ...f, title: e.target.value }))} className="ll-input" required placeholder="e.g., Sorting Algorithms Check" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Subject</label>
                  <input type="text" value={customForm.subject} onChange={(e) => setCustomForm((f) => ({ ...f, subject: e.target.value }))} className="ll-input" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Topic</label>
                  <input type="text" value={customForm.topic} onChange={(e) => setCustomForm((f) => ({ ...f, topic: e.target.value }))} className="ll-input" required />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-[#24143D]">
                    Questions ({customForm.questions.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCustomForm((f) => ({ ...f, questions: [...f.questions, EMPTY_QUESTION()] }))}
                    className="ll-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </button>
                </div>

                {customForm.questions.map((q, qIdx) => (
                  <div key={qIdx} className="p-4 rounded-xl bg-[#F5F1FA] border border-[#EAE1F7] space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#382451]">
                      <span>Question {qIdx + 1}</span>
                      {customForm.questions.length > 1 && (
                        <button type="button" onClick={() => setCustomForm((f) => ({ ...f, questions: f.questions.filter((_, i) => i !== qIdx) }))} className="text-rose-600 hover:underline">
                          Remove
                        </button>
                      )}
                    </div>
                    <input type="text" value={q.question} onChange={(e) => setCustomForm((f) => ({ ...f, questions: f.questions.map((item, i) => (i === qIdx ? { ...item, question: e.target.value } : item)) }))} className="ll-input" placeholder="Question prompt" required />
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <input type="radio" name={`custom-c-${qIdx}`} checked={q.correctIndex === oIdx} onChange={() => setCustomForm((f) => ({ ...f, questions: f.questions.map((item, i) => (i === qIdx ? { ...item, correctIndex: oIdx } : item)) }))} className="accent-[#24143D]" />
                          <input type="text" value={opt} onChange={(e) => setCustomForm((f) => ({ ...f, questions: f.questions.map((item, i) => (i === qIdx ? { ...item, options: item.options.map((o, j) => (j === oIdx ? e.target.value : o)) } : item)) }))} className="ll-input" placeholder={`Option ${oIdx + 1}`} required />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={savingCustom} className="ll-btn-primary px-6 py-2.5 text-sm">
                  {savingCustom ? 'Saving...' : 'Save Private MCQ Set'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ================= CATEGORY B: DESCRIPTIVE ASSESSMENT ================= */}
      {category === 'descriptive' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Config + Saved list */}
          <div className="lg:col-span-4 space-y-4">
            <form onSubmit={handleGenerateDescriptive} noValidate={preview} className="ll-card p-5 space-y-3.5">
              <h2 className="font-display font-bold text-base text-[#24143D]">
                Generate Descriptive Set
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Subject</label>
                <input type="text" value={descConfig.subject} onChange={(e) => setDescConfig((f) => ({ ...f, subject: e.target.value }))} placeholder="e.g., Operating Systems" className="ll-input" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Topic</label>
                <input type="text" value={descConfig.topic} onChange={(e) => setDescConfig((f) => ({ ...f, topic: e.target.value }))} placeholder="e.g., Deadlock Handling & Paging" className="ll-input" required />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Marks / Q</label>
                  <select value={descConfig.marksPerQuestion} onChange={(e) => setDescConfig((f) => ({ ...f, marksPerQuestion: Number(e.target.value) }))} className="ll-input">
                    <option value={2}>2 Marks (Short)</option>
                    <option value={5}>5 Marks</option>
                    <option value={7}>7 Marks</option>
                    <option value={10}>10 Marks (Long)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Questions</label>
                  <select value={descConfig.count} onChange={(e) => setDescConfig((f) => ({ ...f, count: Number(e.target.value) }))} className="ll-input">
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Questions</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Difficulty</label>
                <select value={descConfig.difficulty} onChange={(e) => setDescConfig((f) => ({ ...f, difficulty: e.target.value }))} className="ll-input">
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <button type="submit" disabled={generatingDesc} className="w-full ll-btn-primary py-2.5 text-sm inline-flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                {generatingDesc ? 'Generating Rubric & Questions...' : 'Generate Assessment'}
              </button>
            </form>

            {descAssessments.length > 0 && (
              <div className="ll-card p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A467A] px-1">
                  Your Descriptive Sets
                </p>
                {descAssessments.map((a) => (
                  <button
                    key={a._id}
                    type="button"
                    onClick={() => {
                      setActiveDesc(a);
                      setDescAnswers({});
                    }}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition ${
                      activeDesc?._id === a._id
                        ? 'bg-[#F5F1FA] border-[#6941A5] text-[#24143D]'
                        : 'bg-white border-[#EAE1F7] text-[#382451] hover:bg-[#F5F1FA]'
                    }`}
                  >
                    <p className="font-semibold truncate">{a.title}</p>
                    <p className="text-[#5A467A] mt-0.5">{a.maxMarks} marks · {a.descriptiveQuestions?.length || 0} Qs</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Descriptive Attempt Workspace */}
          <div className="lg:col-span-8 ll-card p-6">
            {!activeDesc ? (
              <div className="min-h-[360px] flex flex-col items-center justify-center text-center text-[#5A467A]">
                <FileText className="w-10 h-10 text-[#C2ADE8] mb-3" />
                <p className="font-display font-bold text-base text-[#24143D]">
                  University Descriptive Evaluation
                </p>
                <p className="text-xs max-w-md mt-1.5 leading-relaxed">
                  Generate a 2, 5, 7, or 10-mark question set. Submit via the rich text editor or upload a typed multi-page PDF for rubric-based AI grading and a downloadable PDF report.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EAE1F7]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="ll-badge bg-[#24143D] text-white">{activeDesc.maxMarks} Marks</span>
                      <span className={`ll-badge ${diffClass(activeDesc.difficulty)}`}>{activeDesc.difficulty}</span>
                      {preview && <span className="ll-badge bg-[#FDF8EE] text-[#5E4819] border border-[#EBDAB0]">Demo Preview</span>}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#24143D]">{activeDesc.title}</h2>
                    <p className="text-xs text-[#5A467A] mt-0.5">{activeDesc.subject} · {activeDesc.topic}</p>
                  </div>

                  {/* Submission method toggle */}
                  <div className="inline-flex rounded-lg border border-[#DFD4F0] p-0.5 bg-[#F5F1FA]">
                    <button
                      type="button"
                      onClick={() => setDescSubMethod('rich_text')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                        descSubMethod === 'rich_text' ? 'bg-white text-[#24143D] shadow-xs' : 'text-[#5A467A]'
                      }`}
                    >
                      Rich Text Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setDescSubMethod('pdf_upload')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                        descSubMethod === 'pdf_upload' ? 'bg-white text-[#24143D] shadow-xs' : 'text-[#5A467A]'
                      }`}
                    >
                      Upload PDF
                    </button>
                  </div>
                </div>

                {/* Questions */}
                <div className="space-y-5">
                  {(activeDesc.descriptiveQuestions || []).map((q, idx) => (
                    <div key={q._id} className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-[#24143D] leading-snug">
                          Q{idx + 1}. {q.prompt}
                        </p>
                        <span className="ll-badge bg-[#D6BFFF] text-[#24143D] shrink-0">
                          {q.marks} Marks
                        </span>
                      </div>
                      {q.expectedGuidance && (
                        <p className="text-xs text-[#5A467A] italic">Scope: {q.expectedGuidance}</p>
                      )}
                      {descSubMethod === 'rich_text' && (
                        <RichTextEditor
                          value={descAnswers[q._id]?.html || ''}
                          onChange={(html, text) =>
                            setDescAnswers((prev) => ({ ...prev, [q._id]: { html, text } }))
                          }
                          placeholder={`Write your ${q.marks}-mark answer for Q${idx + 1}...`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {descSubMethod === 'pdf_upload' && (
                  <div className="p-5 rounded-xl bg-[#F5F1FA] border-2 border-dashed border-[#C9B4EE] text-center space-y-2">
                    <FileUp className="w-8 h-8 text-[#6941A5] mx-auto" />
                    <p className="text-sm font-semibold text-[#24143D]">
                      Upload PDF Answer Sheet (Max 10 MB)
                    </p>
                    <p className="text-xs text-[#5A467A] max-w-md mx-auto">
                      Label answers clearly as <code>Q1:</code>, <code>Q2:</code>, etc. Typed/searchable PDFs are extracted automatically. Scanned or handwritten image-only PDFs require OCR and will return an explicit error instead of fabricated marks.
                    </p>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                      className="mt-2 text-xs text-[#382451] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#24143D] file:text-white hover:file:bg-[#382451]"
                    />
                    {pdfFile && (
                      <p className="text-xs font-semibold text-emerald-700">
                        Selected: {pdfFile.name} ({Math.round(pdfFile.size / 1024)} KB)
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAE1F7]">
                  <p className="text-[11px] text-[#5A467A] inline-flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#6941A5]" />
                    Evaluated by Gemini AI against server-stored marking rubrics.
                  </p>
                  <button
                    type="button"
                    onClick={handleSubmitDescriptive}
                    disabled={submittingDesc}
                    className="ll-btn-primary px-6 py-2.5 text-sm"
                  >
                    {submittingDesc ? 'Evaluating Submission...' : 'Submit for AI Evaluation'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= CATEGORY C: CODING ASSESSMENT ================= */}
      {category === 'coding' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 space-y-4">
            <form onSubmit={handleGenerateCoding} noValidate={preview} className="ll-card p-5 space-y-3.5">
              <h2 className="font-display font-bold text-base text-[#24143D]">
                Configure Coding Set
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Language</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'python', label: 'Python' },
                    { id: 'cpp', label: 'C++' },
                    { id: 'java', label: 'Java' },
                    { id: 'javascript', label: 'JavaScript' },
                  ].map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setCodingConfig((f) => ({ ...f, language: lang.id }))}
                      className={`py-2 rounded-lg text-xs font-semibold border transition ${
                        codingConfig.language === lang.id
                          ? 'bg-[#24143D] border-[#24143D] text-white'
                          : 'bg-white border-[#DFD4F0] text-[#382451] hover:border-[#6941A5]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Topic</label>
                <input type="text" value={codingConfig.topic} onChange={(e) => setCodingConfig((f) => ({ ...f, topic: e.target.value }))} placeholder="e.g., Binary Trees, Sliding Window" className="ll-input" required />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Difficulty</label>
                  <select value={codingConfig.difficulty} onChange={(e) => setCodingConfig((f) => ({ ...f, difficulty: e.target.value }))} className="ll-input">
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382451] mb-1">Problems</label>
                  <select value={codingConfig.count} onChange={(e) => setCodingConfig((f) => ({ ...f, count: Number(e.target.value) }))} className="ll-input">
                    {[1, 2, 3].map((n) => <option key={n} value={n}>{n} Problem{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" disabled={generatingCoding} className="w-full ll-btn-primary py-2.5 text-sm inline-flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                {generatingCoding ? 'Generating...' : 'Generate Problems'}
              </button>
            </form>

            {codingAssessments.length > 0 && (
              <div className="ll-card p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A467A] px-1">
                  Your Coding Sets
                </p>
                {codingAssessments.map((a) => (
                  <button
                    key={a._id}
                    type="button"
                    onClick={() => {
                      setActiveCoding(a);
                      setActiveProblemIdx(0);
                      const init = {};
                      (a.codingQuestions || []).forEach((q) => {
                        init[q._id] = q.starterCode || '';
                      });
                      setCodeMap(init);
                    }}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition ${
                      activeCoding?._id === a._id
                        ? 'bg-[#F5F1FA] border-[#6941A5] text-[#24143D]'
                        : 'bg-white border-[#EAE1F7] text-[#382451] hover:bg-[#F5F1FA]'
                    }`}
                  >
                    <p className="font-semibold truncate">{a.title}</p>
                    <p className="text-[#5A467A] mt-0.5 uppercase">{a.language} · {a.codingQuestions?.length || 0} problems</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-8 ll-card p-6">
            {!currentProblem ? (
              <div className="min-h-[360px] flex flex-col items-center justify-center text-center text-[#5A467A]">
                <Code2 className="w-10 h-10 text-[#C2ADE8] mb-3" />
                <p className="font-display font-bold text-base text-[#24143D]">
                  Coding Assessment Studio
                </p>
                <p className="text-xs max-w-md mt-1.5 leading-relaxed">
                  Choose C++, Python, Java, or JavaScript and submit code for thorough static AI Code Review covering correctness, time/space complexity, quality, and edge cases.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE1F7]">
                  <div className="flex flex-wrap gap-2">
                    {activeCoding.codingQuestions.map((p, idx) => (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => setActiveProblemIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          idx === activeProblemIdx
                            ? 'bg-[#24143D] text-white'
                            : 'bg-[#F5F1FA] text-[#382451] border border-[#EAE1F7]'
                        }`}
                      >
                        P{idx + 1}. {p.title}
                      </button>
                    ))}
                  </div>
                  <span className="ll-badge bg-[#D6BFFF] text-[#24143D]">
                    {currentProblem.marks} Marks
                  </span>
                </div>

                {/* Statement & formats */}
                <div className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#24143D]">{currentProblem.title}</h2>
                  <p className="text-sm text-[#24143D] leading-relaxed">{currentProblem.problemStatement}</p>

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    {currentProblem.inputFormat && (
                      <div className="p-3 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7]">
                        <p className="font-bold text-[#24143D] mb-1">Input Format</p>
                        <p className="text-[#5A467A]">{currentProblem.inputFormat}</p>
                      </div>
                    )}
                    {currentProblem.outputFormat && (
                      <div className="p-3 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7]">
                        <p className="font-bold text-[#24143D] mb-1">Output Format</p>
                        <p className="text-[#5A467A]">{currentProblem.outputFormat}</p>
                      </div>
                    )}
                  </div>

                  {currentProblem.constraints?.length > 0 && (
                    <div className="text-xs">
                      <p className="font-bold text-[#24143D] mb-1">Constraints</p>
                      <ul className="list-disc pl-5 text-[#5A467A] space-y-0.5 font-mono text-[11px]">
                        {currentProblem.constraints.map((c, i) => <li key={i}>{c}</li>)}
                      </ul>
                    </div>
                  )}

                  {currentProblem.sampleTestCases?.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {currentProblem.sampleTestCases.map((tc, i) => (
                        <div key={i} className="p-3 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7] text-xs font-mono">
                          <p className="font-sans font-bold text-[#24143D] mb-1.5">Sample Case {i + 1}</p>
                          <p><span className="text-[#5A467A]">Input:</span> {tc.input}</p>
                          <p><span className="text-[#5A467A]">Output:</span> {tc.output}</p>
                          {tc.explanation && (
                            <p className="font-sans text-[11px] text-[#5A467A] mt-1">{tc.explanation}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Syntax-highlighted editor */}
                <CodeEditor
                  value={codeMap[currentProblem._id] || ''}
                  onChange={(val) =>
                    setCodeMap((prev) => ({ ...prev, [currentProblem._id]: val }))
                  }
                  language={codingConfig.language || activeCoding.language || 'python'}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-[11px] text-[#5A467A] inline-flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#6941A5]" />
                    <strong>AI Code Review only:</strong> Student code is never executed on the main server.
                  </p>
                  <button
                    type="button"
                    onClick={handleSubmitCoding}
                    disabled={submittingCoding}
                    className="ll-btn-primary px-6 py-2.5 text-sm"
                  >
                    {submittingCoding ? 'Reviewing Code...' : 'Submit for AI Code Review'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <GuestSignupModal
        open={signupModal.open}
        onClose={() => setSignupModal((m) => ({ ...m, open: false }))}
        description={signupModal.description}
      />
    </div>
  );
}
