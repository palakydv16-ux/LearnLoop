import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { LoopMascot } from '../components/LoopMascot';
import { getErrorMessage } from '../services/api';

function strengthScore(pw) {
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (/[A-Z]/.test(pw)) s += 1;
  if (/[a-z]/.test(pw)) s += 1;
  if (/\d/.test(pw)) s += 1;
  return s;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const score = strengthScore(password);
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const bars = ['bg-rose-400', 'bg-orange-400', 'bg-amber-400', 'bg-emerald-500', 'bg-emerald-600'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Please enter your full name (at least 2 characters).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email address.');
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      return setError('Password must be 8+ characters with uppercase, lowercase, and a number.');
    }
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password, confirmPassword });
      toast.success('Account created! Welcome to LearnLoop.');
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err);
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
            Build consistent academic habits
          </h2>
          <div className="mt-5 space-y-2 text-xs text-white/75 text-left inline-block">
            <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#D6BFFF]" /> Subjects, topics, and goal tracking</p>
            <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#D6BFFF]" /> MCQ, descriptive, and coding practice</p>
            <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#D6BFFF]" /> Evaluation reports & verified streaks</p>
          </div>
        </div>

        <p className="text-xs text-white/45">LearnLoop · Academic Workspace</p>
      </div>

      <div className="flex flex-col justify-center px-6 sm:px-12 py-10 bg-[#F5F1FA]">
        <div className="w-full max-w-md mx-auto ll-card p-8">
          <div className="lg:hidden mb-6">
            <Link to="/">
              <Logo size={32} />
            </Link>
          </div>

          <h1 className="font-display text-2xl font-bold text-[#24143D]">Create your account</h1>
          <p className="mt-1.5 text-sm text-[#5A467A]">
            Start organizing your coursework and assessments.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#382451] mb-1">Full name</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="ll-input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#382451] mb-1">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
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
              <label htmlFor="reg-password" className="block text-xs font-semibold text-[#382451] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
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
              {password && (
                <div className="mt-2">
                  <div className="flex gap-1 h-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div key={lvl} className={`flex-1 rounded-full ${score >= lvl ? bars[score] : 'bg-[#EAE1F7]'}`} />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-[#5A467A]">
                    Strength: <span className="font-semibold text-[#24143D]">{labels[score]}</span>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#382451] mb-1">Confirm password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="ll-input pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full ll-btn-primary py-2.5 text-sm inline-flex items-center justify-center gap-2 mt-1"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#5A467A]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#24143D] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
