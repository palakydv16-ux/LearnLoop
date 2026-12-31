import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Download,
  Edit3,
  FileText,
  FileUp,
  Info,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage, isPreviewActive } from '../services/api';
import { GuestSignupModal } from '../components/GuestSignupModal';

const DOC_TYPES = [
  { value: 'auto', label: 'Auto-detect' },
  { value: 'syllabus', label: 'University Syllabus' },
  { value: 'notes', label: 'Class Notes' },
  { value: 'textbook', label: 'Textbook / Material' },
  { value: 'pyq', label: 'Previous-Year Paper (PYQ)' },
  { value: 'other', label: 'Other' },
];

const MARKS_OPTIONS = [1, 2, 3, 5, 7, 10];
const COUNT_OPTIONS = [10, 20, 30, 50];
const DIFF_OPTIONS = ['Easy', 'Medium', 'Hard', 'Mixed'];
const IMPORTANCE_OPTIONS = ['All', 'High', 'Moderate', 'Low'];

function renderFormattedAnswer(text = '') {
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-1.5" />;
    const isBullet = /^[-*•]\s+/.test(trimmed);
    const cleaned = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;
    const parts = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    const nodes = parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx} className="font-semibold text-[#24143D]">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={idx} className="px-1 py-0.5 rounded bg-[#EFE8FA] text-[#382451] text-xs font-mono">{part.slice(1, -1)}</code>;
      }
      return <span key={idx}>{part}</span>;
    });
    if (isBullet) {
      return (
        <div key={i} className="flex items-start gap-2 pl-1">
          <span className="mt-2 w-1 h-1 rounded-full bg-[#6941A5] shrink-0" />
          <p className="flex-1">{nodes}</p>
        </div>
      );
    }
    return <p key={i}>{nodes}</p>;
  });
}

export function ExamPredictorPage() {
  const preview = isPreviewActive();
  const [tab, setTab] = useState('documents'); // 'documents' | 'generate' | 'bank'
  const [aiConfigured, setAiConfigured] = useState(null);

  // Documents
  const [documents, setDocuments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [uploadSubject, setUploadSubject] = useState('');
  const [uploadType, setUploadType] = useState('auto');
  const [uploading, setUploading] = useState(false);

  // Generation config
  const [genForm, setGenForm] = useState({
    subject: '',
    topic: '',
    marks: 5,
    questionCount: 10,
    difficulty: 'Mixed',
    importance: 'All',
    selectedDocIds: [],
  });
  const [generating, setGenerating] = useState(false);

  // Question banks
  const [sets, setSets] = useState([]);
  const [activeSet, setActiveSet] = useState(null);
  const [loadingBank, setLoadingBank] = useState(false);

  // Bank filters & UI
  const [search, setSearch] = useState('');
  const [marksFilter, setMarksFilter] = useState('all');
  const [diffFilter, setDiffFilter] = useState('all');
  const [impFilter, setImpFilter] = useState('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyCompleted, setOnlyCompleted] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});
  const [editingQ, setEditingQ] = useState(null);
  const [editDraft, setEditDraft] = useState({ question: '', suggestedAnswer: '' });
  const [signupModal, setSignupModal] = useState({ open: false, title: undefined, description: undefined });

  const openSignupPrompt = (title, description) => {
    setSignupModal({ open: true, title, description });
  };

  const loadDocuments = async () => {
    try {
      const { data } = await api.get('/predictor/documents');
      const list = data.data.documents || [];
      setDocuments(list);
      const readyIds = list.filter((d) => d.extractedStatus === 'ready').map((d) => d._id);
      setGenForm((f) => ({
        ...f,
        selectedDocIds: f.selectedDocIds.length ? f.selectedDocIds.filter((id) => readyIds.includes(id)) : readyIds,
      }));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const loadSets = async (openId = null) => {
    try {
      const { data } = await api.get('/predictor/sets');
      const list = data.data.sets || [];
      setSets(list);
      const target = openId || activeSet?._id || (list.length ? list[0]._id : null);
      if (target) {
        await openSet(target);
      } else {
        setActiveSet(null);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openSet = async (id) => {
    setLoadingBank(true);
    try {
      const { data } = await api.get(`/predictor/sets/${id}`);
      setActiveSet(data.data.questionSet);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingBank(false);
    }
  };

  useEffect(() => {
    api.get('/ai/status').then(({ data }) => setAiConfigured(Boolean(data.data?.configured))).catch(() => setAiConfigured(false));
    api.get('/subjects').then(({ data }) => setSubjects(data.data.subjects || [])).catch(() => {});
    loadDocuments();
    loadSets();
  }, []);

  const readyDocs = documents.filter((d) => d.extractedStatus === 'ready');
  const selectedPyqCount = readyDocs.filter(
    (d) => genForm.selectedDocIds.includes(d._id) && d.docType === 'pyq'
  ).length;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (preview) {
      openSignupPrompt(
        'Ready to unlock your learning potential?',
        'Create your free LearnLoop account to upload study PDFs, extract page-referenced text, and generate exam questions.'
      );
      return;
    }
    if (!uploadFiles.length) return toast.error('Select at least one PDF file.');
    setUploading(true);
    try {
      const fd = new FormData();
      uploadFiles.forEach((f) => fd.append('pdfs', f));
      fd.append('subject', uploadSubject.trim() || 'General');
      if (uploadType !== 'auto') fd.append('docType', uploadType);

      const { data } = await api.post('/predictor/documents/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setUploadFiles([]);
      await loadDocuments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateDocType = async (docId, docType) => {
    if (preview) {
      openSignupPrompt(
        'Ready to unlock your learning potential?',
        'Create your free LearnLoop account to upload, organize, and analyse your own study PDFs.'
      );
      return;
    }
    try {
      await api.patch(`/predictor/documents/${docId}`, { docType });
      toast.success('Document type updated.');
      loadDocuments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteDoc = async (doc) => {
    if (preview) {
      openSignupPrompt(
        'Ready to unlock your learning potential?',
        'Create your free LearnLoop account to upload and manage your own study PDF library.'
      );
      return;
    }
    if (!window.confirm(`Remove "${doc.originalName}"?`)) return;
    try {
      await api.delete(`/predictor/documents/${doc._id}`);
      toast.success('Document removed.');
      loadDocuments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleDocSelection = (docId) => {
    setGenForm((f) => ({
      ...f,
      selectedDocIds: f.selectedDocIds.includes(docId)
        ? f.selectedDocIds.filter((id) => id !== docId)
        : [...f.selectedDocIds, docId],
    }));
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (preview) {
      openSignupPrompt(
        'Ready to unlock your learning potential?',
        'Create your free LearnLoop account to generate personalized, evidence-based exam questions.'
      );
      return;
    }
    if (!genForm.subject.trim()) return toast.error('Select or enter a subject.');
    if (!genForm.selectedDocIds.length) {
      return toast.error('Select at least one readable PDF document first.');
    }
    setGenerating(true);
    try {
      const { data } = await api.post('/predictor/generate', {
        subject: genForm.subject.trim(),
        topic: genForm.topic.trim() || 'All Available Topics',
        marks: Number(genForm.marks),
        questionCount: Number(genForm.questionCount),
        difficulty: genForm.difficulty,
        importance: genForm.importance,
        documentIds: genForm.selectedDocIds,
      });
      toast.success(data.message);
      await loadSets(data.data.questionSet._id);
      setTab('bank');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const patchQuestion = async (questionId, patch) => {
    if (!activeSet) return;
    try {
      const { data } = await api.patch(`/predictor/sets/${activeSet._id}/questions/${questionId}`, patch);
      setActiveSet((prev) => ({
        ...prev,
        questions: prev.questions.map((q) => (q._id === questionId ? data.data.question : q)),
      }));
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };

  const handleSaveEdit = async () => {
    if (!editingQ) return;
    const ok = await patchQuestion(editingQ._id, editDraft);
    if (ok) {
      toast.success('Question updated.');
      setEditingQ(null);
    }
  };

  const handleDeleteSet = async (setId) => {
    if (preview) {
      openSignupPrompt(
        'Ready to unlock your learning potential?',
        'Create your free LearnLoop account to manage and delete saved question banks in the cloud.'
      );
      return;
    }
    if (!window.confirm('Delete this saved question bank?')) return;
    try {
      await api.delete(`/predictor/sets/${setId}`);
      toast.success('Question bank deleted.');
      await loadSets();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleExportPdf = async (mode) => {
    if (!activeSet) return;
    if (preview) {
      openSignupPrompt(
        'Ready to unlock your learning potential?',
        'Create your free LearnLoop account to export formatted question papers and suggested answers as downloadable PDFs.'
      );
      return;
    }
    try {
      const response = await api.get(`/predictor/sets/${activeSet._id}/export`, {
        params: { mode },
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `learnloop-${activeSet.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${mode === 'questions_only' ? 'questions' : 'questions-answers'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'PDF export failed.'));
    }
  };

  const filteredQuestions = useMemo(() => {
    const qs = activeSet?.questions || [];
    const term = search.trim().toLowerCase();
    return qs.filter((q) => {
      if (marksFilter !== 'all' && Number(q.marks) !== Number(marksFilter)) return false;
      if (diffFilter !== 'all' && q.difficulty !== diffFilter) return false;
      if (impFilter !== 'all' && q.importance !== impFilter) return false;
      if (onlyBookmarked && !q.bookmarked) return false;
      if (onlyCompleted && !q.isCompleted) return false;
      if (
        term &&
        !`${q.question} ${q.supportingTopic} ${q.sourceDocument}`.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [activeSet, search, marksFilter, diffFilter, impFilter, onlyBookmarked, onlyCompleted]);

  const impClass = (imp) =>
    imp === 'High'
      ? 'bg-rose-50 text-rose-700 border border-rose-200'
      : imp === 'Moderate'
      ? 'bg-amber-50 text-amber-800 border border-amber-200'
      : 'bg-[#F5F1FA] text-[#382451] border border-[#DFD4F0]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6941A5]">
            Evidence-Based Preparation
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#24143D]">
            Exam Question Predictor
          </h1>
          <p className="text-sm text-[#5A467A] mt-1">
            Upload syllabi, notes, textbooks, and PYQs to generate cited, mark-structured exam questions with suggested answers.
          </p>
        </div>
        {preview && (
          <span className="ll-badge bg-[#FDF8EE] text-[#5E4819] border border-[#EBDAB0] whitespace-nowrap shrink-0 self-start sm:self-auto">
            Visual Preview Data
          </span>
        )}
      </div>

      {/* Honest Disclaimer */}
      <div className="p-3.5 rounded-xl bg-[#F5F1FA] border border-[#E2D4F6] flex items-start gap-2.5 text-xs text-[#382451]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#6941A5]" />
        <span>
          <strong>Transparency Note:</strong> Importance categories (High, Moderate, Low) are evidence-based estimates derived solely from the documents you upload—they are <em>not</em> guaranteed exam probabilities. Repetition counts are displayed only when verified in uploaded PYQ PDFs.
        </span>
      </div>

      {aiConfigured === false && (
        <div className="p-3.5 rounded-xl bg-[#FDF8EE] border border-[#EBDAB0] flex items-start gap-2.5 text-xs text-[#5E4819]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            Live question generation uses your existing backend <code>GEMINI_API_KEY</code> in <code>server/.env</code>. Currently not configured; showing existing/demo data only.
          </span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#EAE1F7]">
        {[
          { key: 'documents', label: `Source Documents (${documents.length})`, icon: FileUp },
          { key: 'generate', label: 'Generate Questions', icon: Sparkles },
          { key: 'bank', label: `Question Bank (${sets.length})`, icon: FileText },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 -mb-px inline-flex items-center gap-1.5 transition ${
              tab === key
                ? 'border-[#24143D] text-[#24143D]'
                : 'border-transparent text-[#5A467A] hover:text-[#24143D]'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* ============ TAB 1: SOURCE DOCUMENTS ============ */}
      {tab === 'documents' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={handleUpload} className="lg:col-span-5 ll-card p-6 space-y-4">
            <h2 className="font-display font-bold text-base text-[#24143D]">
              Upload Study PDFs
            </h2>
            <p className="text-xs text-[#5A467A]">
              Upload up to 8 PDFs at once (max 10 MB each). Extracted text is cached by page number so you can reuse documents without re-uploading.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#382451] mb-1">Subject</label>
              <input
                type="text"
                list="ll-subject-suggestions"
                value={uploadSubject}
                onChange={(e) => setUploadSubject(e.target.value)}
                placeholder="e.g., Operating Systems"
                className="ll-input"
              />
              <datalist id="ll-subject-suggestions">
                {subjects.map((s) => (
                  <option key={s._id} value={s.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#382451] mb-1">Document Type</label>
              <select value={uploadType} onChange={(e) => setUploadType(e.target.value)} className="ll-input">
                {DOC_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F1FA] border-2 border-dashed border-[#C9B4EE] text-center">
              <FileUp className="w-7 h-7 text-[#6941A5] mx-auto mb-2" />
              <input
                type="file"
                accept="application/pdf,.pdf"
                multiple
                onChange={(e) => setUploadFiles(Array.from(e.target.files || []))}
                className="text-xs text-[#382451] w-full file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#24143D] file:text-white hover:file:bg-[#382451]"
              />
              {uploadFiles.length > 0 && (
                <p className="mt-2 text-xs font-semibold text-[#24143D]">
                  {uploadFiles.length} PDF file(s) selected
                </p>
              )}
              <p className="mt-2 text-[11px] text-[#5A467A]">
                Scanned/image-only PDFs without embedded text will be flagged clearly (OCR unavailable).
              </p>
            </div>

            <button type="submit" disabled={uploading} className="w-full ll-btn-primary py-2.5 text-sm">
              {uploading ? 'Extracting Text...' : 'Upload & Extract PDFs'}
            </button>
          </form>

          <div className="lg:col-span-7 ll-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-base text-[#24143D]">
                Stored Document Library
              </h2>
              <span className="text-xs text-[#5A467A]">
                {readyDocs.length} ready for analysis
              </span>
            </div>

            {documents.length === 0 ? (
              <div className="py-12 text-center text-[#5A467A]">
                <FileText className="w-9 h-9 text-[#C2ADE8] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#24143D]">No documents uploaded yet</p>
                <p className="text-xs mt-1">Upload syllabi, class notes, textbooks, or previous-year papers to begin.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div key={doc._id} className="p-4 rounded-xl bg-[#F5F1FA] border border-[#EAE1F7] space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#24143D] truncate">{doc.originalName}</p>
                          <span
                            className={`ll-badge ${
                              doc.extractedStatus === 'ready'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {doc.extractedStatus === 'ready' ? 'Text Ready' : 'Unreadable'}
                          </span>
                        </div>
                        <p className="text-xs text-[#5A467A] mt-0.5">
                          {doc.subject} · {doc.pageCount} page(s) · {doc.wordCount?.toLocaleString() || 0} words
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={doc.docType}
                          onChange={(e) => handleUpdateDocType(doc._id, e.target.value)}
                          className="text-xs rounded-lg border border-[#DFD4F0] bg-white px-2.5 py-1.5 text-[#24143D]"
                          aria-label="Document type"
                        >
                          {DOC_TYPES.filter((t) => t.value !== 'auto').map((t) => (
                            <option key={t.value} value={t.value}>{t.label}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          title="Remove document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {doc.extractedStatus === 'unreadable' && doc.unreadableReason && (
                      <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                        {doc.unreadableReason}
                      </p>
                    )}

                    {doc.keyTerms?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {doc.keyTerms.slice(0, 8).map((term) => (
                          <span key={term} className="px-2 py-0.5 rounded bg-white border border-[#EAE1F7] text-[10px] font-medium text-[#382451]">
                            {term}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ TAB 2: GENERATE QUESTIONS ============ */}
      {tab === 'generate' && (
        <form onSubmit={handleGenerate} noValidate={preview} className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 ll-card p-6 space-y-4">
            <h2 className="font-display font-bold text-base text-[#24143D]">
              Generation Parameters
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Subject</label>
                <input
                  type="text"
                  list="ll-gen-subjects"
                  value={genForm.subject}
                  onChange={(e) => setGenForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Select or enter subject"
                  className="ll-input"
                  required
                />
                <datalist id="ll-gen-subjects">
                  {subjects.map((s) => (
                    <option key={s._id} value={s.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">
                  Topic (leave blank for all topics)
                </label>
                <input
                  type="text"
                  value={genForm.topic}
                  onChange={(e) => setGenForm((f) => ({ ...f, topic: e.target.value }))}
                  placeholder="All Available Topics"
                  className="ll-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#382451] mb-1.5">Question Marks</label>
              <div className="flex flex-wrap gap-2">
                {MARKS_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setGenForm((f) => ({ ...f, marks: m }))}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                      genForm.marks === m
                        ? 'bg-[#24143D] border-[#24143D] text-white'
                        : 'bg-white border-[#DFD4F0] text-[#382451] hover:border-[#6941A5]'
                    }`}
                  >
                    {m} {m === 1 ? 'Mark' : 'Marks'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Number of Questions</label>
                <select
                  value={genForm.questionCount}
                  onChange={(e) => setGenForm((f) => ({ ...f, questionCount: Number(e.target.value) }))}
                  className="ll-input"
                >
                  {COUNT_OPTIONS.map((c) => <option key={c} value={c}>{c} Questions</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Difficulty</label>
                <select
                  value={genForm.difficulty}
                  onChange={(e) => setGenForm((f) => ({ ...f, difficulty: e.target.value }))}
                  className="ll-input"
                >
                  {DIFF_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382451] mb-1">Importance Filter</label>
                <select
                  value={genForm.importance}
                  onChange={(e) => setGenForm((f) => ({ ...f, importance: e.target.value }))}
                  className="ll-input"
                >
                  {IMPORTANCE_OPTIONS.map((im) => <option key={im} value={im}>{im}</option>)}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={generating || (!preview && readyDocs.length === 0)}
              className="w-full ll-btn-primary py-3 text-sm inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? 'Analysing Documents & Generating...' : 'Generate Evidence-Based Questions'}
            </button>
          </div>

          <div className="lg:col-span-5 ll-card p-6 space-y-3">
            <h2 className="font-display font-bold text-base text-[#24143D]">
              Select Source Documents
            </h2>
            {readyDocs.length === 0 ? (
              <p className="text-xs text-[#5A467A] py-6">
                No readable PDFs available yet. Upload documents in the <strong>Source Documents</strong> tab first.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {readyDocs.map((doc) => {
                  const checked = genForm.selectedDocIds.includes(doc._id);
                  return (
                    <label
                      key={doc._id}
                      className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition ${
                        checked ? 'bg-[#F5F1FA] border-[#6941A5]' : 'bg-white border-[#EAE1F7]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDocSelection(doc._id)}
                        className="mt-0.5 accent-[#24143D]"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#24143D] truncate">{doc.originalName}</p>
                        <p className="text-[11px] text-[#5A467A] uppercase">
                          {doc.docType} · {doc.pageCount}p
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {readyDocs.length > 0 && selectedPyqCount === 0 && (
              <div className="p-3 rounded-lg bg-[#FDF8EE] border border-[#EBDAB0] text-[11px] text-[#5E4819]">
                No PYQ document selected — previous-year repetition analysis will be marked unavailable transparently.
              </div>
            )}
          </div>
        </form>
      )}

      {/* ============ TAB 3: QUESTION BANK ============ */}
      {tab === 'bank' && (
        <div className="space-y-5">
          {/* Set Switcher + Export Controls */}
          <div className="ll-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={activeSet?._id || ''}
                onChange={(e) => openSet(e.target.value)}
                className="ll-input w-full sm:w-80"
                disabled={sets.length === 0}
              >
                {sets.length === 0 && <option>No saved question banks yet</option>}
                {sets.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.title} ({s.questionCount} Qs)
                  </option>
                ))}
              </select>

              {activeSet && (
                <>
                  <button
                    type="button"
                    onClick={() => setTab('generate')}
                    className="ll-btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5"
                    title="Generate again"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSet(activeSet._id)}
                    className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                    title="Delete set"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {activeSet && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleExportPdf('questions_only')}
                  className="ll-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export Questions PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleExportPdf('with_answers')}
                  className="ll-btn-primary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export Q + Answers PDF
                </button>
              </div>
            )}
          </div>

          {activeSet?.analysisNotes?.length > 0 && (
            <div className="p-3 rounded-xl bg-[#FDF8EE] border border-[#EBDAB0] text-xs text-[#5E4819] space-y-1">
              {activeSet.analysisNotes.map((note, idx) => (
                <p key={idx}>• {note}</p>
              ))}
            </div>
          )}

          {/* Filter Bar */}
          {activeSet && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#8C7CA6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search questions..."
                  className="ll-input pl-9"
                />
              </div>
              <select value={marksFilter} onChange={(e) => setMarksFilter(e.target.value)} className="ll-input w-auto min-w-[120px]">
                <option value="all">All Marks</option>
                {MARKS_OPTIONS.map((m) => <option key={m} value={m}>{m}M</option>)}
              </select>
              <select value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)} className="ll-input w-auto min-w-[144px]">
                <option value="all">All Difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <select value={impFilter} onChange={(e) => setImpFilter(e.target.value)} className="ll-input w-auto min-w-[158px]">
                <option value="all">All Importance</option>
                <option value="High">High</option>
                <option value="Moderate">Moderate</option>
                <option value="Low">Low</option>
              </select>
              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 ${
                  onlyBookmarked ? 'bg-[#24143D] border-[#24143D] text-white' : 'bg-white border-[#DFD4F0] text-[#382451]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" /> Saved
              </button>
              <button
                type="button"
                onClick={() => setOnlyCompleted((v) => !v)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 ${
                  onlyCompleted ? 'bg-[#24143D] border-[#24143D] text-white' : 'bg-white border-[#DFD4F0] text-[#382451]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Done
              </button>
            </div>
          )}

          {/* Question Cards */}
          {loadingBank ? (
            <div className="h-48 rounded-xl bg-[#EFE8FA] animate-pulse" />
          ) : !activeSet ? (
            <div className="ll-card p-12 text-center text-[#5A467A]">
              <FileText className="w-10 h-10 text-[#C2ADE8] mx-auto mb-2" />
              <p className="font-semibold text-[#24143D]">No question banks generated yet</p>
              <button type="button" onClick={() => setTab('generate')} className="mt-4 ll-btn-primary px-5 py-2 text-xs">
                Generate Your First Set
              </button>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="ll-card p-8 text-center text-sm text-[#5A467A]">
              No questions match your current filters.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q, idx) => {
                const isExpanded = Boolean(expandedIds[q._id]);
                return (
                  <div key={q._id} className="ll-card p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ll-badge bg-[#24143D] text-white">Q{idx + 1}</span>
                        <span className="ll-badge bg-[#EFE8FA] text-[#6941A5]">{q.marks} Marks</span>
                        <span className={`ll-badge ${impClass(q.importance)}`}>
                          {q.importance} Importance
                        </span>
                        <span className="ll-badge bg-[#F5F1FA] border border-[#EAE1F7] text-[#382451]">
                          {q.difficulty}
                        </span>
                        <span className="ll-badge bg-[#F5F1FA] border border-[#EAE1F7] text-[#5A467A]">
                          Evidence: {q.evidenceStrength}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => patchQuestion(q._id, { bookmarked: !q.bookmarked })}
                          className={`p-1.5 rounded-lg transition ${
                            q.bookmarked ? 'text-[#6941A5] bg-[#EFE8FA]' : 'text-[#5A467A] hover:bg-[#F5F1FA]'
                          }`}
                          title="Bookmark question"
                        >
                          <Bookmark className="w-4 h-4" fill={q.bookmarked ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => patchQuestion(q._id, { isCompleted: !q.isCompleted })}
                          className={`p-1.5 rounded-lg transition ${
                            q.isCompleted ? 'text-emerald-700 bg-emerald-50' : 'text-[#5A467A] hover:bg-[#F5F1FA]'
                          }`}
                          title="Mark completed"
                        >
                          {q.isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQ(q);
                            setEditDraft({ question: q.question, suggestedAnswer: q.suggestedAnswer || '' });
                          }}
                          className="p-1.5 rounded-lg text-[#5A467A] hover:bg-[#F5F1FA]"
                          title="Edit question"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className={`text-sm sm:text-base font-semibold leading-snug ${q.isCompleted ? 'line-through text-[#8C7CA6]' : 'text-[#24143D]'}`}>
                      {q.question}
                    </p>

                    {/* Evidence Metadata */}
                    <div className="p-3 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7] text-xs text-[#5A467A] space-y-1">
                      <p>
                        <strong className="text-[#24143D]">Reason:</strong> {q.reason}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
                        {q.supportingTopic && <span><strong className="text-[#24143D]">Topic:</strong> {q.supportingTopic}</span>}
                        {q.sourceDocument && (
                          <span>
                            <strong className="text-[#24143D]">Source:</strong> {q.sourceDocument}
                            {q.sourcePage ? ` (Page ${q.sourcePage})` : ''}
                          </span>
                        )}
                        <span>
                          <strong className="text-[#24143D]">PYQ Status:</strong>{' '}
                          {q.appearedInPyq
                            ? `Matched (${q.pyqRepetitionCount} uploaded paper${q.pyqRepetitionCount > 1 ? 's' : ''})`
                            : q.pyqEvidenceNote || 'Not verified'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedIds((prev) => ({ ...prev, [q._id]: !prev[q._id] }))}
                      className="text-xs font-semibold text-[#6941A5] hover:text-[#24143D] inline-flex items-center gap-1"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      {isExpanded ? 'Hide Suggested Answer' : 'View Suggested Answer'}
                    </button>

                    {isExpanded && (
                      <div className="p-4 rounded-xl bg-[#F5F1FA] border border-[#E2D4F6] text-sm text-[#24143D] space-y-1.5 leading-relaxed">
                        {q.suggestedAnswer ? (
                          renderFormattedAnswer(q.suggestedAnswer)
                        ) : (
                          <p className="text-xs text-[#5A467A]">No suggested answer recorded.</p>
                        )}
                        {q.missingInfoNote && (
                          <p className="mt-2 pt-2 border-t border-[#E2D4F6] text-xs text-[#5E4819]">
                            <strong>Source Material Gap:</strong> {q.missingInfoNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Edit Question Modal */}
      {editingQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24143D]/45 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white rounded-2xl border border-[#EAE1F7] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#24143D]">Edit Question</h2>
              <button type="button" onClick={() => setEditingQ(null)} className="p-1.5 rounded-lg hover:bg-[#F5F1FA]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#382451] mb-1">Question</label>
              <textarea
                rows={3}
                value={editDraft.question}
                onChange={(e) => setEditDraft((d) => ({ ...d, question: e.target.value }))}
                className="ll-input resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#382451] mb-1">Suggested Answer</label>
              <textarea
                rows={6}
                value={editDraft.suggestedAnswer}
                onChange={(e) => setEditDraft((d) => ({ ...d, suggestedAnswer: e.target.value }))}
                className="ll-input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingQ(null)} className="ll-btn-secondary px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="button" onClick={handleSaveEdit} className="ll-btn-primary px-5 py-2 text-xs">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      <GuestSignupModal
        open={signupModal.open}
        onClose={() => setSignupModal((m) => ({ ...m, open: false }))}
        title={signupModal.title}
        description={signupModal.description}
      />
    </div>
  );
}
