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
    <div className="min-h-screen flex items-center justify-center bg-[#F8F5FD] px-4 py-12">
      <div className="w-full max-w-md ll-card p-8">
        <Link to="/" className="inline-block mb-6">
          <Logo size={34} />
        </Link>

        <h1 className="font-display text-2xl font-extrabold text-[#24143D]">Reset your password</h1>
        <p className="mt-2 text-sm text-[#5A467A]">
          Enter your registered email address to request a password reset link.
        </p>

        {emailConfigured === false && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex gap-2.5 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              Email delivery (SMTP) is not configured on this server yet, so reset emails cannot be
              sent until SMTP credentials are added to <code>server/.env</code>.
            </span>
          </div>
        )}

        {status && (
          <div
            className={`mt-4 p-3.5 rounded-xl border text-sm flex gap-2.5 ${
              status.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-sm font-semibold text-[#24143D] mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4.5 h-4.5 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="fp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="ll-input pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="w-full ll-btn-primary py-3 text-sm">
            {submitting ? 'Submitting...' : 'Request Reset Link'}
          </button>
        </form>

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#6941A5] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to log in
        </Link>
      </div>
    </div>
  );
}
