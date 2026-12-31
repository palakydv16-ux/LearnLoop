import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage, isPreviewActive } from '../services/api';
import { LoadingScreen } from '../components/LoadingScreen';
import { GuestSignupModal } from '../components/GuestSignupModal';

export function AssessmentReportPage() {
  const { id } = useParams();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const preview = isPreviewActive();

  useEffect(() => {
    api
      .get(`/assessments/submissions/${id}`)
      .then(({ data }) => setSubmission(data.data.submission))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPdf = async () => {
    if (preview) {
      setSignupModalOpen(true);
      return;
    }
    try {
      const response = await api.get(`/assessments/submissions/${id}/report`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `learnloop-report-${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to download PDF report.'));
    }
  };

  if (loading) return <LoadingScreen label="Loading evaluation report..." />;
  if (!submission) {
    return (
      <div className="ll-card p-10 text-center">
        <p className="text-sm text-[#5A467A]">Evaluation report not found.</p>
        <Link to="/app/assessment-history" className="mt-4 inline-flex ll-btn-primary px-4 py-2 text-xs">
          Back to History
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/app/assessment-history" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#382451] hover:text-[#24143D]">
          <ArrowLeft className="w-4 h-4" /> Back to Assessment History
        </Link>
        <button type="button" onClick={handleDownloadPdf} className="ll-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5">
          <Download className="w-4 h-4" /> Download PDF Report
        </button>
      </div>

      {/* Header Summary */}
      <div className="rounded-2xl bg-[#24143D] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <span className="ll-badge bg-white/12 text-[#D6BFFF] uppercase">
            {submission.evaluationMode === 'ai_code_review'
              ? 'AI Code Review (No Sandbox)'
              : 'AI Rubric Evaluation'}
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold">{submission.assessmentTitle}</h1>
          <p className="text-xs text-white/70 mt-1">
            {submission.subject} · {submission.topic} · {new Date(submission.completedAt).toLocaleString()}
          </p>
          {submission.overallFeedback && (
            <p className="mt-4 text-sm text-white/85 max-w-2xl leading-relaxed">
              {submission.overallFeedback}
            </p>
          )}
        </div>

        <div className="px-6 py-4 rounded-xl bg-white/10 border border-white/15 text-center shrink-0">
          <p className="text-[11px] uppercase tracking-wider text-white/65">Total Score</p>
          <p className="font-display text-3xl font-bold mt-1">
            {submission.totalMarks}/{submission.maxMarks}
          </p>
          <p className="text-xs font-semibold text-[#D6BFFF] mt-0.5">{submission.percentage}%</p>
        </div>
      </div>

      {preview && (
        <div className="p-3 rounded-xl bg-[#FDF8EE] border border-[#EBDAB0] text-xs text-[#5E4819] flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0" />
          <span>This is a clearly labelled demo evaluation report illustrating how live Gemini AI evaluations appear.</span>
        </div>
      )}

      {/* Question evaluations */}
      <div className="space-y-4">
        {(submission.evaluations || []).map((ev, i) => (
          <div key={i} className="ll-card p-6 space-y-3.5">
            <div className="flex items-start justify-between gap-4 border-b border-[#EFE8FA] pb-3">
              <h2 className="font-display font-bold text-base text-[#24143D]">
                Q{ev.questionNumber || i + 1}. {ev.prompt}
              </h2>
              <span className="ll-badge bg-[#D6BFFF] text-[#24143D] shrink-0 text-xs px-3 py-1">
                {ev.marksAwarded} / {ev.maxMarks}
              </span>
            </div>

            {ev.conceptualCorrectness && (
              <div className="text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A467A] mb-0.5">Conceptual Correctness</p>
                <p className="text-[#24143D]">{ev.conceptualCorrectness}</p>
              </div>
            )}
            {ev.technicalAccuracy && (
              <div className="text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A467A] mb-0.5">Technical Accuracy</p>
                <p className="text-[#24143D]">{ev.technicalAccuracy}</p>
              </div>
            )}
            {ev.logicCorrectness && (
              <div className="text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A467A] mb-0.5">Logic Correctness</p>
                <p className="text-[#24143D]">{ev.logicCorrectness}</p>
              </div>
            )}
            {(ev.timeComplexity || ev.spaceComplexity) && (
              <div className="flex flex-wrap gap-3 text-xs">
                <span className="px-3 py-1.5 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7]">
                  <strong>Time Complexity:</strong> {ev.timeComplexity || 'N/A'}
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7]">
                  <strong>Space Complexity:</strong> {ev.spaceComplexity || 'N/A'}
                </span>
              </div>
            )}
            {ev.codeQuality && (
              <div className="text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A467A] mb-0.5">Code Quality</p>
                <p className="text-[#24143D]">{ev.codeQuality}</p>
              </div>
            )}

            {ev.missingPoints?.length > 0 && (
              <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900">
                <p className="font-bold mb-1">Missing Key Points</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {ev.missingPoints.map((pt, idx) => <li key={idx}>{pt}</li>)}
                </ul>
              </div>
            )}

            {ev.edgeCaseAnalysis?.length > 0 && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <p className="font-bold mb-1">Edge-Case Analysis</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {ev.edgeCaseAnalysis.map((pt, idx) => <li key={idx}>{pt}</li>)}
                </ul>
              </div>
            )}

            {ev.suggestions?.length > 0 && (
              <div className="p-3.5 rounded-lg bg-[#F5F1FA] border border-[#E2D4F6] text-xs text-[#24143D]">
                <p className="font-bold text-[#24143D] mb-1">Suggestions for Improvement</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {ev.suggestions.map((pt, idx) => <li key={idx}>{pt}</li>)}
                </ul>
              </div>
            )}

            {ev.modelAnswer && (
              <div className="p-3.5 rounded-lg bg-[#F5F1FA] border border-[#EAE1F7] text-xs text-[#382451]">
                <p className="font-bold text-[#24143D] mb-1">Model Answer / Optimal Approach</p>
                <p className="leading-relaxed whitespace-pre-wrap">{ev.modelAnswer}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <GuestSignupModal
        open={signupModalOpen}
        onClose={() => setSignupModalOpen(false)}
        description="Create your free LearnLoop account to download full PDF evaluation reports with marks, feedback, and model answers."
      />
    </div>
  );
}
