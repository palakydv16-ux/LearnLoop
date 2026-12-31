import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardCheck,
  Code2,
  Download,
  Eye,
  FileText,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage, isPreviewActive } from '../services/api';
import { GuestSignupModal } from '../components/GuestSignupModal';

export function AssessmentHistoryPage() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'mcq' | 'descriptive' | 'coding'
  const [loading, setLoading] = useState(true);
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const preview = isPreviewActive();

  useEffect(() => {
    api
      .get('/assessments/history')
      .then(({ data }) => setHistory(data.data.history || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPdf = async (item) => {
    if (preview) {
      setSignupModalOpen(true);
      return;
    }
    try {
      const response = await api.get(item.reportUrl, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-report.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not download PDF report.'));
    }
  };

  const filtered = filter === 'all' ? history : history.filter((h) => h.kind === filter);
  const avgPct = filtered.length
    ? Math.round(filtered.reduce((s, x) => s + (x.percentage || 0), 0) / filtered.length)
    : 0;

  const iconFor = (kind) => {
    if (kind === 'descriptive') return FileText;
    if (kind === 'coding') return Code2;
    return ClipboardCheck;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6941A5]">Records</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#24143D]">
            Assessment History
          </h1>
          <p className="text-sm text-[#5A467A] mt-1">
            Review every MCQ, descriptive evaluation, and AI code review report in one place.
          </p>
        </div>
        <Link to="/app/assessments" className="ll-btn-primary px-4 py-2 text-xs self-start sm:self-auto">
          New Assessment
        </Link>
      </div>

      {/* Compact Performance Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ll-card p-4">
          <p className="text-xs font-medium text-[#5A467A]">Total Submissions</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#24143D]">{filtered.length}</p>
        </div>
        <div className="ll-card p-4">
          <p className="text-xs font-medium text-[#5A467A]">Average Score</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#24143D]">{avgPct}%</p>
        </div>
        <div className="ll-card p-4 col-span-2 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#5A467A] flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-[#6941A5]" /> Recent Trend
            </p>
            <div className="mt-2 flex items-end gap-1.5 h-10">
              {filtered.slice(0, 8).reverse().map((x) => (
                <div
                  key={x._id}
                  title={`${x.title}: ${x.percentage}%`}
                  className="w-6 rounded-t bg-[#6941A5]/80 hover:bg-[#24143D] transition"
                  style={{ height: `${Math.max(14, x.percentage)}%` }}
                />
              ))}
              {filtered.length === 0 && <span className="text-xs text-[#8C7CA6]">No data yet</span>}
            </div>
          </div>
          {preview && (
            <span className="ll-badge bg-[#FDF8EE] text-[#5E4819] border border-[#EBDAB0] shrink-0">
              Demo Data
            </span>
          )}
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All Types' },
          { key: 'mcq', label: 'MCQ Practice' },
          { key: 'descriptive', label: 'Descriptive' },
          { key: 'coding', label: 'Coding' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
              filter === f.key
                ? 'bg-[#24143D] border-[#24143D] text-white'
                : 'bg-white border-[#DFD4F0] text-[#382451] hover:border-[#6941A5]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="ll-card overflow-hidden">
        {loading ? (
          <div className="h-56 animate-pulse bg-[#F5F1FA]" />
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-semibold text-[#24143D]">No assessments recorded yet</p>
            <p className="text-xs text-[#5A467A] mt-1">
              Complete an MCQ, descriptive, or coding assessment to view detailed reports here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F1FA] border-b border-[#EAE1F7] text-[11px] font-bold uppercase tracking-wider text-[#5A467A]">
                <tr>
                  <th className="px-5 py-3">Assessment</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3 hidden lg:table-cell">Evaluation Feedback</th>
                  <th className="px-5 py-3 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8FA]">
                {filtered.map((item) => {
                  const Icon = iconFor(item.kind);
                  return (
                    <tr key={`${item.kind}-${item._id}`} className="hover:bg-[#FAF8FD]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#D6BFFF] text-[#6941A5] flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#24143D] text-sm">{item.title}</p>
                            <p className="text-xs text-[#5A467A]">
                              {item.subject} · {item.topic}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="ll-badge bg-[#F5F1FA] border border-[#EAE1F7] text-[#382451]">
                          {item.type}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5A467A] whitespace-nowrap">
                        {new Date(item.completedAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-[#24143D] text-xs">
                          {item.marksObtained} / {item.maxMarks}
                        </p>
                        <p
                          className={`text-[11px] font-bold ${
                            item.percentage >= 80
                              ? 'text-emerald-700'
                              : item.percentage >= 50
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {item.percentage}%
                        </p>
                      </td>
                      <td className="px-4 py-3.5 hidden lg:table-cell text-xs text-[#5A467A] max-w-xs truncate">
                        {item.feedbackSummary}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={
                              item.kind === 'mcq'
                                ? `/app/quizzes/results/${item._id}`
                                : `/app/assessment-history/${item._id}`
                            }
                            className="ll-btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </Link>
                          {item.reportUrl && (
                            <button
                              type="button"
                              onClick={() => handleDownloadPdf(item)}
                              className="ll-btn-primary px-2.5 py-1.5 text-xs inline-flex items-center gap-1"
                              title="Download PDF Report"
                            >
                              <Download className="w-3.5 h-3.5" /> PDF
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <GuestSignupModal
        open={signupModalOpen}
        onClose={() => setSignupModalOpen(false)}
        description="Create your free LearnLoop account to download detailed PDF evaluation reports and keep your assessment history saved permanently."
      />
    </div>
  );
}
