import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Logo } from '../components/Logo';
import { api, getErrorMessage } from '../services/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailConfigured, setEmailConfigured] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    api
      .get('/auth/capabilities')
      .then(({ data }) => setEmailConfigured(Boolean(data.data?.emailDeliveryConfigured)))
      .catch(() => setEmailConfigured(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setStatus({ type: 'success', message: data.message });
    } catch (err) {
      setStatus({ type: 'error', message: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F1FA] px-4 py-12">
      <div className="w-full max-w-md ll-card p-8">
        <Link to="/" className="inline-block mb-6">
          <Logo size={32} />
        </Link>

        <h1 className="font-display text-xl font-bold text-[#24143D]">Reset your password</h1>
        <p className="mt-1.5 text-sm text-[#5A467A]">
          Enter your registered email address to request a reset link.
        </p>

        {emailConfigured === false && (
          <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 flex gap-2 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              SMTP email delivery is not configured on this server yet. Add SMTP settings to <code>server/.env</code> to enable reset emails.
            </span>
          </div>
        )}

        {status && (
          <div className={`mt-4 p-3 rounded-lg border text-xs flex gap-2 ${status.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
            {status.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-xs font-semibold text-[#382451] mb-1.5">Email address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input id="fp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="ll-input pl-10" />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="w-full ll-btn-primary py-2.5 text-sm">
            {submitting ? 'Submitting...' : 'Request Reset Link'}
          </button>
        </form>

        <Link to="/login" className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6941A5] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
        </Link>
      </div>
    </div>
  );
}
