import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileText,
  Flame,
  Sparkles,
  Target,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { LoopMascot } from '../components/LoopMascot';
import { useAuth } from '../context/AuthContext';

const CAPABILITIES = [
  {
    icon: BookOpen,
    title: 'Structured Subject Tracking',
    description: 'Organize university subjects into topics, study notes, and live completion milestones.',
  },
  {
    icon: ClipboardCheck,
    title: 'MCQ Practice Lab',
    description: 'Configure topic, difficulty, question count, and timer with secure server-side grading.',
  },
  {
    icon: FileText,
    title: 'Descriptive AI Evaluation',
    description: 'Submit 2, 5, 7, or 10-mark answers via rich text or PDF for rubric-based feedback and reports.',
  },
  {
    icon: Code2,
    title: 'Coding Review Studio',
    description: 'Practice C++, Python, Java, or JavaScript with syntax highlighting and AI complexity reviews.',
  },
  {
    icon: Target,
    title: 'Integrated Study Planner',
    description: 'Convert daily goals and AI-generated day-wise plans into trackable academic tasks.',
  },
  {
    icon: Flame,
    title: 'Verified Streaks & Badges',
    description: 'Earn backend-verified study streaks and claimable achievements grounded in real activity.',
  },
];

const CYCLE = [
  { step: '01', name: 'Plan', text: 'Set goals and generate day-wise schedules.' },
  { step: '02', name: 'Learn', text: 'Clarify difficult concepts with Loop AI.' },
  { step: '03', name: 'Practice', text: 'Solve MCQ, descriptive, and coding assessments.' },
  { step: '04', name: 'Improve', text: 'Review rubrics, missing points, and reports.' },
  { step: '05', name: 'Achieve', text: 'Sustain streaks and earn verified badges.' },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#24143D]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#EAE1F7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="focus:outline-none">
            <Logo size={32} />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A467A]">
            <a href="#capabilities" className="hover:text-[#24143D] transition">Platform</a>
            <a href="#assessment-suite" className="hover:text-[#24143D] transition">Assessments</a>
            <a href="#cycle" className="hover:text-[#24143D] transition">Methodology</a>
            <a href="#loop-ai" className="hover:text-[#24143D] transition">Loop AI</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link to="/app/dashboard" className="ll-btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5">
                Open Workspace <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-[#382451] hover:text-[#24143D] px-3 py-2 transition">
                  Sign in
                </Link>
                <Link to="/register" className="ll-btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="ll-hero-surface border-b border-[#EAE1F7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFE8FA] border border-[#D6BFFF] text-[#6941A5] text-xs font-semibold mb-5">
              <Sparkles className="w-3.5 h-3.5 text-[#6941A5]" />
              Academic Learning & Assessment Workspace
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#24143D] leading-[1.12]">
              Structured preparation for serious students.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#5A467A] max-w-2xl leading-relaxed">
              LearnLoop brings coursework organization, MCQ practice, university-style descriptive
              assessments, AI code reviews, and study planning into one calm, focused platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? '/app/dashboard' : '/register'}
                className="ll-btn-primary px-6 py-3 text-sm inline-flex items-center gap-2"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/preview"
                className="ll-btn-secondary px-5 py-3 text-sm inline-flex items-center gap-2"
              >
                Explore Live Preview
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#5A467A]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6941A5]" /> MCQ, Descriptive & Coding
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6941A5]" /> Rubric-Based PDF Reports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6941A5]" /> Server-Verified Streaks
              </span>
            </div>
          </motion.div>

          {/* Clean academic product card preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-[#EAE1F7] bg-white shadow-lg overflow-hidden">
              <div className="bg-[#24143D] px-5 py-3.5 flex items-center justify-between text-white">
                <span className="text-xs font-semibold tracking-wide">Assessment & Practice Centre</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-white/12 text-[#D6BFFF]">3 Modes</span>
              </div>
              <div className="p-5 space-y-3">
                {[
                  { icon: ClipboardCheck, label: 'MCQ Practice', meta: 'Timed · Server-graded' },
                  { icon: FileText, label: 'Descriptive Evaluation', meta: '2 / 5 / 7 / 10 Marks · PDF' },
                  { icon: Code2, label: 'Coding Assessment', meta: 'C++ · Python · Java · JS' },
                ].map(({ icon: Icon, label, meta }) => (
                  <div key={label} className="flex items-center justify-between p-3.5 rounded-xl bg-[#F5F1FA] border border-[#EAE1F7]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#EFE8FA] text-[#6941A5] flex items-center justify-center">
                        <Icon className="w-4.5 h-4.5 text-[#6941A5]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#24143D]">{label}</p>
                        <p className="text-xs text-[#5A467A]">{meta}</p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-[#6941A5]" />
                  </div>
                ))}

                <div className="pt-3 border-t border-[#EFE8FA] flex items-center gap-3">
                  <LoopMascot size={56} state="idle" />
                  <div>
                    <p className="text-xs font-semibold text-[#24143D]">Supported by Loop AI</p>
                    <p className="text-[11px] text-[#5A467A]">
                      Concept explanations, rubric feedback, and day-wise planning.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="py-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#6941A5]">Platform</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#24143D]">
            Designed for depth, clarity, and consistency
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#5A467A]">
            Every module connects to a single academic progress record without visual clutter.
          </p>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="ll-card p-6 hover:border-[#D6BFFF] transition">
              <div className="w-10 h-10 rounded-lg bg-[#EFE8FA] text-[#6941A5] flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-[#24143D]">{title}</h3>
              <p className="mt-2 text-sm text-[#5A467A] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Assessment Suite highlight */}
      <section id="assessment-suite" className="py-16 bg-[#F5F1FA] border-y border-[#EAE1F7]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid md:grid-cols-3 gap-5">
          <div className="ll-card p-6">
            <span className="ll-badge bg-[#D6BFFF] text-[#24143D]">MCQ Practice</span>
            <h3 className="mt-3 font-display font-bold text-lg text-[#24143D]">Objective Testing</h3>
            <p className="mt-2 text-sm text-[#5A467A]">
              5, 10, 15, 20, or custom question counts with configurable timers and server-side answer verification.
            </p>
          </div>
          <div className="ll-card p-6 border-[#D6BFFF]">
            <span className="ll-badge bg-[#24143D] text-white">Descriptive</span>
            <h3 className="mt-3 font-display font-bold text-lg text-[#24143D]">University Answer Grading</h3>
            <p className="mt-2 text-sm text-[#5A467A]">
              Write in a structured rich text editor or upload typed multi-page PDFs for rubric-based AI evaluation and downloadable PDF reports.
            </p>
          </div>
          <div className="ll-card p-6">
            <span className="ll-badge bg-[#D6BFFF] text-[#24143D]">Coding</span>
            <h3 className="mt-3 font-display font-bold text-lg text-[#24143D]">Static AI Code Review</h3>
            <p className="mt-2 text-sm text-[#5A467A]">
              Line-numbered syntax editor for C++, Python, Java, and JavaScript with logic, complexity, and edge-case reviews.
            </p>
          </div>
        </div>
      </section>

      {/* Methodology */}
      <section id="cycle" className="py-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-[#6941A5]">Methodology</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#24143D]">
            PLAN → LEARN → PRACTICE → IMPROVE → ACHIEVE
          </h2>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CYCLE.map((item) => (
            <div key={item.step} className="ll-card p-5">
              <span className="text-xs font-bold text-[#6941A5]">{item.step}</span>
              <h3 className="mt-2 font-display font-bold text-base text-[#24143D]">{item.name}</h3>
              <p className="mt-1.5 text-xs text-[#5A467A] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Loop AI Banner */}
      <section id="loop-ai" className="pb-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="rounded-2xl bg-[#24143D] text-white p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6BFFF] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Loop AI Companion
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
              Turn study questions into actionable plans.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
              Ask academic doubts, review code step by step, or request a day-wise revision schedule
              and save every task straight into your Learning Goals.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={isAuthenticated ? '/app/loop-ai' : '/register'}
                className="px-5 py-2.5 rounded-lg bg-white text-[#24143D] text-sm font-semibold hover:bg-[#D6BFFF] transition inline-flex items-center gap-2"
              >
                Open Loop AI <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/preview"
                className="px-5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition"
              >
                Preview Demo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="p-5 rounded-2xl bg-white/8 border border-white/10">
              <LoopMascot size={140} state="idle" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAE1F7] bg-[#F5F1FA] py-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size={26} />
          <p className="text-xs text-[#5A467A] text-center">
            Learn something new. Practice. Grow every day.
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold text-[#382451]">
            <Link to="/login" className="hover:text-[#6941A5]">Sign in</Link>
            <Link to="/register" className="hover:text-[#6941A5]">Register</Link>
            <Link to="/preview" className="hover:text-[#6941A5]">Preview</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
