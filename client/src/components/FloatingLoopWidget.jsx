import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { LoopMascot } from './LoopMascot';

export function FloatingLoopWidget() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const quickPrompts = [
    'Explain Binary Search Trees with complexity',
    'Create a 5-day revision plan for OS',
    'Give me practice questions on DBMS 3NF',
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="w-76 sm:w-80 rounded-2xl bg-white border border-[#EAE1F7] shadow-xl overflow-hidden"
          >
            <div className="bg-[#24143D] px-4 py-3 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D6BFFF]" />
                <span className="font-display font-semibold text-sm">Loop AI Assistant</span>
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
              <p className="text-xs text-[#5A467A] mb-3 leading-relaxed">
                Need concept clarification, code review guidance, or a structured study schedule?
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
                    className="w-full text-left text-xs font-medium px-3 py-2 rounded-lg bg-[#F5F1FA] hover:bg-[#D6BFFF] text-[#24143D] border border-[#EAE1F7] transition flex items-center justify-between gap-2"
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
                className="w-full ll-btn-primary py-2.5 text-xs flex items-center justify-center gap-1.5"
              >
                Open Loop AI Workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-white border border-[#DFD4F0] shadow-lg hover:border-[#6941A5] pl-1.5 pr-3.5 py-1 transition cursor-pointer"
        aria-label="Toggle Loop AI assistant"
      >
        <div className="w-9 h-9 flex items-center justify-center">
          <LoopMascot size={36} state={open ? 'happy' : 'idle'} />
        </div>
        <span className="text-xs font-semibold text-[#24143D] hidden sm:inline">Loop AI</span>
      </button>
    </div>
  );
}
