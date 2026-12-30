import { motion, AnimatePresence } from 'framer-motion';

const COLORS = ['#6941A5', '#D6BFFF', '#F59E0B', '#22C55E', '#EC4899', '#3B82F6'];

export function ConfettiBurst({ show }) {
  const pieces = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const distance = 90 + (i % 4) * 38;
    return {
      id: i,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 30,
      rotate: (i % 2 === 0 ? 1 : -1) * (160 + i * 18),
      color: COLORS[i % COLORS.length],
      size: 6 + (i % 3) * 3,
    };
  });

  return (
    <AnimatePresence>
      {show && (
        <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden">
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
              animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15, rotate: p.rotate }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.15, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                width: p.size,
                height: p.size * 0.65,
                borderRadius: 2,
                backgroundColor: p.color,
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
