import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { LoopMascot } from '../components/LoopMascot';
import { getErrorMessage } from '../services/api';

export function LoginPage() {
  const { login, enterPreviewMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/app/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login({ email: trimmedEmail, password, remember });
      toast.success(`Welcome back, ${user.name}.`);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to sign in. Check your credentials.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      <div className="hidden lg:flex flex-col justify-between bg-[#24143D] text-white p-12">
        <Link to="/">
          <Logo size={36} dark showTagline />
        </Link>

        <div className="my-auto max-w-sm mx-auto text-center">
          <LoopMascot size={140} state="idle" className="mx-auto" />
          <h2 className="mt-6 font-display text-2xl font-bold leading-snug">
            Focused learning, measurable progress.
          </h2>
          <p className="mt-3 text-sm text-white/70 leading-relaxed">
            Sign in to access your subjects, MCQ/descriptive/coding assessments, evaluation reports, and Loop AI workspace.
          </p>
        </div>

        <p className="text-xs text-white/45">
          LearnLoop · PLAN → LEARN → PRACTICE → IMPROVE → ACHIEVE
        </p>
      </div>

      <div className="flex flex-col justify-center px-6 sm:px-12 py-12 bg-[#F5F1FA]">
        <div className="w-full max-w-md mx-auto ll-card p-8">
          <div className="lg:hidden mb-6">
            <Link to="/">
              <Logo size={32} />
            </Link>
          </div>

          <h1 className="font-display text-2xl font-bold text-[#24143D]">Sign in to LearnLoop</h1>
          <p className="mt-1.5 text-sm text-[#5A467A]">
            Enter your credentials to continue to your workspace.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#382451] mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="ll-input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#382451] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="ll-input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5A467A] hover:text-[#24143D]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs text-[#5A467A] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-[#24143D]"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[#6941A5] hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full ll-btn-primary py-2.5 text-sm inline-flex items-center justify-center gap-2"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#5A467A]">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-[#24143D] hover:underline">
              Create one
            </Link>
          </p>

          <div className="mt-5 pt-4 border-t border-[#EFE8FA]">
            <button
              type="button"
              onClick={() => {
                enterPreviewMode();
                navigate('/app/dashboard');
              }}
              className="w-full ll-btn-secondary py-2 text-xs"
            >
              Try Interactive Guest Demo (No Sign-Up Needed)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
