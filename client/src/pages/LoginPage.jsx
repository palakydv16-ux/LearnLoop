import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { LoopMascot } from '../components/LoopMascot';
import { getErrorMessage } from '../services/api';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/app/dashboard';

  // All fields strictly empty by default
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
      toast.success(`Welcome back, ${user.name}!`);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to sign in. Please check your credentials.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between ll-sidebar-gradient text-white p-12 relative overflow-hidden">
        <Link to="/">
          <Logo size={40} dark showTagline />
        </Link>

        <div className="my-auto flex flex-col items-center text-center max-w-md mx-auto">
          <LoopMascot size={180} state="waving" showShadow={false} />
          <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight">
            Pick up right where your streak left off
          </h2>
          <p className="mt-3 text-sm text-[#D6BFFF] leading-relaxed">
            Your subjects, personalized study plans, quizzes, and Loop AI history are waiting inside.
          </p>
        </div>

        <p className="text-xs text-white/60">
          LearnLoop · PLAN → LEARN → PRACTICE → IMPROVE → ACHIEVE
        </p>
      </div>

      {/* Right login form */}
      <div className="flex flex-col justify-center px-6 sm:px-12 py-12">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8">
            <Link to="/">
              <Logo size={36} />
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="font-display text-3xl font-extrabold text-[#24143D]">Welcome back</h1>
            <p className="mt-2 text-sm text-[#5A467A]">
              Log in to your LearnLoop account to continue learning.
            </p>

            {error && (
              <div className="mt-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold text-[#24143D] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4.5 h-4.5 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                <label htmlFor="login-password" className="block text-sm font-semibold text-[#24143D] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4.5 h-4.5 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="ll-input pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#73638D] hover:text-[#24143D]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#4E3B6E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#6941A5]"
                  />
                  Remember me
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm font-semibold text-[#6941A5] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full ll-btn-primary py-3 text-sm inline-flex items-center justify-center gap-2 mt-2"
              >
                {submitting ? 'Signing in...' : 'Log in'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#5A467A]">
              New to LearnLoop?{' '}
              <Link to="/register" className="font-bold text-[#6941A5] hover:underline">
                Create an account
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
