import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { LoopMascot } from './LoopMascot';

export function FloatingLoopWidget() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const quickPrompts = [
    'Explain Binary Search Trees simply',
    'Create a 5-day study plan for OS',
    'Quiz me on DBMS Normalization',
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.92 }}
            transition={{ duration: 0.22 }}
            className="w-76 sm:w-80 rounded-2xl bg-white border border-[#E2D4F6] shadow-2xl overflow-hidden"
          >
            <div className="ll-sidebar-gradient px-4 py-3 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D6BFFF]" />
                <span className="font-display font-bold text-sm">Loop AI Companion</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 transition"
                aria-label="Close Loop AI preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-sm text-[#382451] mb-3 leading-relaxed">
                Stuck on a concept or need a personalized study schedule? I’m ready to help!
              </p>
              <div className="space-y-2 mb-4">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate('/app/loop-ai', { state: { prompt } });
                    }}
                    className="w-full text-left text-xs font-medium px-3 py-2 rounded-xl bg-[#F5F1FA] hover:bg-[#EAE0FA] text-[#382451] transition flex items-center justify-between gap-2"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6941A5] shrink-0" />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/app/loop-ai');
                }}
                className="w-full ll-btn-primary py-2.5 text-sm flex items-center justify-center gap-2"
              >
                Open Loop AI Studio
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.96 }}
        className="group relative flex items-center gap-2 rounded-full bg-white border-2 border-[#D6BFFF] shadow-xl p-1.5 pr-3.5 cursor-pointer"
        aria-label="Toggle Loop AI assistant"
      >
        <div className="w-12 h-12 flex items-center justify-center">
          <LoopMascot size={50} state={open ? 'happy' : 'idle'} showShadow={false} />
        </div>
        <div className="text-left leading-tight hidden sm:block">
          <span className="block text-xs font-bold text-[#24143D]">Ask Loop AI</span>
          <span className="block text-[10px] font-medium text-[#6941A5]">Study helper</span>
        </div>
      </motion.button>
    </div>
  );
}
