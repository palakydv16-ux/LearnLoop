import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { LoopMascot } from '../components/LoopMascot';
import { getErrorMessage } from '../services/api';

function evaluatePasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  return score;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  // Strictly empty initial fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const strength = evaluatePasswordStrength(password);
  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-rose-400', 'bg-orange-400', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-600'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      setError('Password must be at least 8 characters with uppercase, lowercase, and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: trimmedName, email: trimmedEmail, password, confirmPassword });
      toast.success('Account created! Welcome to LearnLoop.');
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not create your account. Please try again.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      <div className="hidden lg:flex flex-col justify-between ll-sidebar-gradient text-white p-12">
        <Link to="/">
          <Logo size={40} dark showTagline />
        </Link>

        <div className="my-auto flex flex-col items-center text-center max-w-md mx-auto">
          <LoopMascot size={180} state="idle" showShadow={false} />
          <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight">
            Start building your smartest study habit today
          </h2>
          <div className="mt-6 space-y-2.5 text-sm text-[#E6DAF9] text-left">
            <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#D6BFFF]" /> Track subjects, topics, and progress</p>
            <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#D6BFFF]" /> Generate AI quizzes and day-wise plans</p>
            <p className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#D6BFFF]" /> Earn badges & maintain real streaks</p>
          </div>
        </div>

        <p className="text-xs text-white/60">
          LearnLoop · Free for students to build consistent habits
        </p>
      </div>

      <div className="flex flex-col justify-center px-6 sm:px-12 py-10">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-6">
            <Link to="/">
              <Logo size={36} />
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="font-display text-3xl font-extrabold text-[#24143D]">Create your account</h1>
            <p className="mt-2 text-sm text-[#5A467A]">
              Join LearnLoop and personalize your learning journey.
            </p>

            {error && (
              <div className="mt-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="reg-name" className="block text-sm font-semibold text-[#24143D] mb-1.5">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4.5 h-4.5 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                <label htmlFor="reg-email" className="block text-sm font-semibold text-[#24143D] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4.5 h-4.5 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                <label htmlFor="reg-password" className="block text-sm font-semibold text-[#24143D] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4.5 h-4.5 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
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
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1.5 h-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`flex-1 rounded-full transition-colors ${
                            strength >= lvl ? strengthColors[strength] : 'bg-[#EAE1F7]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-[#6B5A87]">
                      Strength: <span className="font-semibold text-[#24143D]">{strengthLabels[strength]}</span> (include uppercase, lowercase, and a number)
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-semibold text-[#24143D] mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4.5 h-4.5 text-[#8C7CA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                className="w-full ll-btn-primary py-3 text-sm inline-flex items-center justify-center gap-2 mt-2"
              >
                {submitting ? 'Creating account...' : 'Create Account'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#5A467A]">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#6941A5] hover:underline">
                Log in
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
