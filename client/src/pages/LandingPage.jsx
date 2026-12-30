import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  HelpCircle,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { LoopMascot } from '../components/LoopMascot';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Organized Subjects & Topics',
    description: 'Structure every course into clear topics, track notes, and watch completion progress update live.',
  },
  {
    icon: Target,
    title: 'Goals & AI Study Planner',
    description: 'Turn daily goals and AI-generated day-wise study plans into actionable tasks you can check off.',
  },
  {
    icon: HelpCircle,
    title: 'Triple-Source Quiz Lab',
    description: 'Practice from the built-in library, generate custom MCQs with Gemini AI, or author your own quizzes.',
  },
  {
    icon: Sparkles,
    title: 'Loop AI Study Companion',
    description: 'Break down tough concepts, debug code step by step, summarize chapters, and get smart hints.',
  },
  {
    icon: Flame,
    title: 'Real Learning Streaks',
    description: 'Verified backend streak tracking rewards real daily progress—not just opening a tab.',
  },
  {
    icon: Award,
    title: 'Achievements & Badges',
    description: 'Unlock and claim earned badges for milestones, quiz mastery, and consistent study habits.',
  },
];

const LOOP_STEPS = [
  { step: '01', label: 'PLAN', desc: 'Organize subjects, set goals, and generate tailored study schedules.' },
  { step: '02', label: 'LEARN', desc: 'Master topics with notes and step-by-step guidance from Loop AI.' },
  { step: '03', label: 'PRACTICE', desc: 'Challenge yourself with timed MCQs and instant answer reviews.' },
  { step: '04', label: 'IMPROVE', desc: 'Spot weak areas through progress metrics and quiz history.' },
  { step: '05', label: 'ACHIEVE', desc: 'Build lasting streaks and claim badges as your skills grow.' },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white text-[#24143D]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-[#EFE8FA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between">
          <Link to="/" className="focus:outline-none">
            <Logo size={36} />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#382451]">
            <a href="#features" className="hover:text-[#6941A5] transition">Features</a>
            <a href="#process" className="hover:text-[#6941A5] transition">How It Works</a>
            <a href="#loop-ai" className="hover:text-[#6941A5] transition">Loop AI</a>
            <a href="#streaks" className="hover:text-[#6941A5] transition">Streaks & Badges</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/app/dashboard" className="ll-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5">
                Open Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#382451] hover:text-[#6941A5] px-3 py-2 transition"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="ll-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
                >
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="ll-hero-gradient relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFE8FA] border border-[#D6BFFF] text-xs font-semibold text-[#6941A5] mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Personalized Smart Learning Companion</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#24143D] leading-[1.08]">
              Learn something new.{' '}
              <span className="bg-gradient-to-r from-[#6941A5] to-[#9333EA] bg-clip-text text-transparent">
                Practice. Grow
              </span>{' '}
              every day.
            </h1>

            <p className="mt-6 text-lg text-[#4E3B6E] max-w-2xl leading-relaxed">
              LearnLoop brings your subjects, study plans, interactive quizzes, daily streaks, and
              an animated AI study assistant together in one calm, focused workspace built for
              school and college students.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={isAuthenticated ? '/app/dashboard' : '/register'}
                className="ll-btn-primary px-7 py-3.5 text-base inline-flex items-center gap-2"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
                <ArrowRight className="w-4.5 h-4.5" />
              </Link>
              <a
                href="#features"
                className="px-6 py-3.5 rounded-xl border border-[#D6BFFF] bg-white hover:bg-[#F5F1FA] text-[#382451] font-semibold text-base transition"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#5A467A]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6941A5]" /> AI Quiz Generation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6941A5]" /> Integrated Study Planner
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6941A5]" /> Verified Daily Streaks
              </span>
            </div>
          </motion.div>

          {/* Hero visual composition with Loop AI Mascot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 relative flex justify-center"
          >
            <div className="relative w-full max-w-md rounded-3xl ll-card-lavender p-6 sm:p-8 shadow-xl">
              <div className="flex flex-col items-center text-center">
                <LoopMascot size={190} state="idle" />
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#D6BFFF] text-xs font-semibold text-[#6941A5]">
                  <Sparkles className="w-3.5 h-3.5" /> Meet Loop AI
                </div>
                <p className="mt-3 text-sm font-medium text-[#382451] max-w-xs">
                  “Ready to tackle Trees, Graphs & OS? Let’s plan your week together!”
                </p>
              </div>

              {/* Floating mini UI cards */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl p-3.5 border border-[#EAE1F7] shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#6941A5]">
                    <Flame className="w-4 h-4 text-orange-500" /> Streak Tracker
                  </div>
                  <p className="mt-1 text-xs text-[#5A467A]">Consistent daily momentum</p>
                </div>
                <div className="bg-white rounded-2xl p-3.5 border border-[#EAE1F7] shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#6941A5]">
                    <TrendingUp className="w-4 h-4 text-emerald-600" /> Smart Quizzes
                  </div>
                  <p className="mt-1 text-xs text-[#5A467A]">Server-graded MCQ reviews</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Explore Features */}
      <section id="features" className="py-20 lg:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#6941A5]">
            Explore Features
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#24143D]">
            Everything you need to study smarter
          </h2>
          <p className="mt-3 text-[#5A467A]">
            Thoughtfully designed tools that work together to turn scattered study notes into measurable progress.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description }, idx) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="ll-card p-6 hover:-translate-y-1 transition-transform"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#F5F1FA] text-[#6941A5] flex items-center justify-center mb-4">
                <Icon className="w-5.5 h-5.5" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#24143D]">{title}</h3>
              <p className="mt-2 text-sm text-[#5A467A] leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Learning Process */}
      <section id="process" className="py-20 bg-[#F5F1FA]/80 border-y border-[#EAE1F7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-[#6941A5]">
              The LearnLoop Cycle
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#24143D]">
              PLAN → LEARN → PRACTICE → IMPROVE → ACHIEVE
            </h2>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {LOOP_STEPS.map(({ step, label, desc }) => (
              <div key={step} className="bg-white rounded-2xl p-5 border border-[#E2D4F6] shadow-xs">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EFE8FA] text-[#6941A5] text-xs font-bold">
                  {step}
                </span>
                <h3 className="mt-3 font-display font-extrabold text-base text-[#24143D] tracking-wide">
                  {label}
                </h3>
                <p className="mt-1.5 text-xs text-[#5A467A] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Loop AI Showcase */}
      <section id="loop-ai" className="py-20 lg:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="rounded-3xl ll-sidebar-gradient text-white p-8 sm:p-12 lg:p-14 grid lg:grid-cols-12 gap-10 items-center shadow-2xl overflow-hidden relative">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#D6BFFF] mb-5">
              <Sparkles className="w-3.5 h-3.5" /> Powered by Google Gemini
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              Meet Loop AI — your study partner that actually saves your plan
            </h2>
            <p className="mt-4 text-[#E6DAF9] leading-relaxed">
              Ask doubts, explore code step by step, request hints before answers, or type:
              <span className="block mt-2 px-4 py-2.5 rounded-xl bg-white/10 text-white text-sm italic border border-white/10">
                “Create a 7-day study plan for Data Structures covering trees, graphs, and heaps.”
              </span>
            </p>
            <div className="mt-6 grid sm:grid-cols-2 gap-3 text-sm text-[#E6DAF9]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#D6BFFF]" /> Structured day-wise schedules
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D6BFFF]" /> One-click save to Learning Goals
              </div>
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#D6BFFF]" /> Instant MCQ quiz generator
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D6BFFF]" /> Context-aware concept coaching
              </div>
            </div>
            <div className="mt-8">
              <Link
                to={isAuthenticated ? '/app/loop-ai' : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#24143D] font-bold hover:bg-[#F5F1FA] transition"
              >
                Try Loop AI Now <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="p-6 rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xs">
              <LoopMascot size={200} state="celebrate" showShadow={false} />
            </div>
          </div>
        </div>
      </section>

      {/* Streaks & Achievements */}
      <section id="streaks" className="py-16 lg:py-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="ll-card-lavender p-8">
            <div className="w-12 h-12 rounded-2xl bg-white text-orange-500 flex items-center justify-center shadow-xs mb-4">
              <Flame className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl font-extrabold text-[#24143D]">
              Honest Daily Learning Streaks
            </h3>
            <p className="mt-3 text-[#4E3B6E] text-sm leading-relaxed">
              Your streak grows only when you complete a meaningful learning activity—like finishing
              a topic, checking off a goal, or submitting a quiz. Track your weekly calendar and
              beat your longest streak record.
            </p>
          </div>
          <div className="ll-card-lavender p-8">
            <div className="w-12 h-12 rounded-2xl bg-white text-[#6941A5] flex items-center justify-center shadow-xs mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl font-extrabold text-[#24143D]">
              Unlockable Achievements & Badges
            </h3>
            <p className="mt-3 text-[#4E3B6E] text-sm leading-relaxed">
              From <strong>First Step</strong> and <strong>Perfect Score</strong> to the{' '}
              <strong>30-Day Streak</strong> trophy, every badge is verified on the backend and
              celebrated with a special reveal animation.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAE1F7] bg-[#FAF8FD] py-10 mt-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size={30} />
          <p className="text-xs text-[#6B5A87] text-center">
            Learn something new. Practice. Grow every day. · Built with the MERN Stack & Google Gemini.
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold text-[#382451]">
            <Link to="/login" className="hover:text-[#6941A5]">Log in</Link>
            <Link to="/register" className="hover:text-[#6941A5]">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
