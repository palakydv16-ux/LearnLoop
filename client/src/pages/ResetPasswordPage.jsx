import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { Logo } from '../components/Logo';
import { api, getErrorMessage } from '../services/api';

export function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      return setError('Password must be 8+ characters with uppercase, lowercase, and a number.');
    }
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setSubmitting(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password, confirmPassword });
      toast.success(data.message || 'Password updated.');
      navigate('/login');
    } catch (err) {
      setError(getErrorMessage(err));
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
        <h1 className="font-display text-xl font-bold text-[#24143D]">Set a new password</h1>
        <p className="mt-1.5 text-sm text-[#5A467A]">Choose a strong password for your account.</p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="rp-pw" className="block text-xs font-semibold text-[#382451] mb-1">New password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input id="rp-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className="ll-input pl-10" />
            </div>
          </div>
          <div>
            <label htmlFor="rp-confirm" className="block text-xs font-semibold text-[#382451] mb-1">Confirm new password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input id="rp-confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" className="ll-input pl-10" />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="w-full ll-btn-primary py-2.5 text-sm">
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
