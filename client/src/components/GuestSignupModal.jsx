import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';

const DEFAULT_TITLE = 'Ready to unlock your learning potential?';
const DEFAULT_DESCRIPTION =
  'Create your free LearnLoop account to generate personalized, evidence-based exam questions.';

export function GuestSignupModal({
  open,
  onClose,
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  highlights = [
    'Save study PDFs & notes securely',
    'Personalized AI evaluations',
    'Permanent progress & streaks',
  ],
}) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleSignUp = () => {
    onClose?.();
    navigate('/register');
  };

  const handleSignIn = () => {
    onClose?.();
    navigate('/login');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24143D]/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ll-guest-signup-title"
          aria-describedby="ll-guest-signup-desc"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-[#E6DCF5] overflow-hidden"
          >
            {/* Dark Purple Accent Header */}
            <div className="relative bg-gradient-to-br from-[#24143D] via-[#382451] to-[#6941A5] px-6 pt-6 pb-7 text-white text-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close signup prompt"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              <div className="mx-auto w-12 h-12 rounded-2xl bg-white/15 border border-[#D6BFFF]/40 flex items-center justify-center shadow-inner mb-3.5">
                <Sparkles className="w-6 h-6 text-[#D6BFFF]" />
              </div>

              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/12 border border-[#D6BFFF]/30 text-[10px] font-bold uppercase tracking-wider text-[#D6BFFF]">
                Free Account Feature
              </span>

              <h2
                id="ll-guest-signup-title"
                className="mt-2.5 font-display text-xl sm:text-[22px] font-bold leading-snug text-white"
              >
                {title}
              </h2>
            </div>

            {/* White Body */}
            <div className="px-6 py-5 space-y-5">
              <p
                id="ll-guest-signup-desc"
                className="text-sm text-[#4A3A63] text-center leading-relaxed"
              >
                {description}
              </p>

              {highlights?.length > 0 && (
                <div className="rounded-xl bg-[#F5F1FA] border border-[#EAE1F7] p-3.5 space-y-2">
                  {highlights.map((item) => (
                    <div key={item} className="flex items-center gap-2.5 text-xs font-medium text-[#24143D]">
                      <CheckCircle2 className="w-4 h-4 text-[#6941A5] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleSignUp}
                  className="w-full ll-btn-primary py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  Sign Up for Free
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full ll-btn-secondary py-2.5 text-sm font-semibold"
                >
                  Continue Exploring Demo
                </button>
              </div>

              <p className="text-center text-xs text-[#5A467A] pt-0.5">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="font-bold text-[#6941A5] hover:text-[#24143D] underline underline-offset-2 transition"
                >
                  Sign In
                </button>
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
