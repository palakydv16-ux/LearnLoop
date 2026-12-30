import { useId } from 'react';
import { motion } from 'framer-motion';

/**
 * Refined Loop AI companion mascot — understated academic slate/navy/violet aesthetic.
 * States: "idle" | "thinking" | "happy" | "celebrate" | "waving"
 */
export function LoopMascot({ size = 104, state = 'idle', className = '', showShadow = false }) {
  const uid = useId().replace(/:/g, '');
  const isThinking = state === 'thinking';
  const isHappy = state === 'celebrate' || state === 'happy';

  return (
    <motion.div
      className={`relative inline-flex flex-col items-center justify-center select-none shrink-0 ${className}`}
      style={{ width: size, height: size }}
      whileHover={{ scale: 1.04 }}
      transition={{ duration: 0.25 }}
      role="img"
      aria-label={`Loop AI assistant (${state})`}
    >
      <div className={`w-full h-full ${isThinking ? 'll-mascot-think' : 'll-mascot-float'}`}>
        <svg viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <defs>
            <linearGradient id={`shell-${uid}`} x1="40" y1="24" x2="120" y2="128" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#F5F1FA" />
            </linearGradient>
            <linearGradient id={`visor-${uid}`} x1="48" y1="46" x2="112" y2="88" gradientUnits="userSpaceOnUse">
              <stop stopColor="#24143D" />
              <stop offset="1" stopColor="#382451" />
            </linearGradient>
          </defs>

          {/* Subtle halo ring */}
          <circle cx="80" cy="80" r="66" fill="#D6BFFF" opacity="0.45" />
          <circle cx="80" cy="80" r="58" stroke="#6941A5" strokeOpacity="0.16" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* Minimal ambient nodes */}
          <circle cx="24" cy="48" r="2.8" fill="#6941A5" className="ll-mascot-sparkle-1" />
          <circle cx="136" cy="54" r="2.4" fill="#382451" opacity="0.45" className="ll-mascot-sparkle-2" />

          {/* Torso */}
          <path
            d="M52 104C52 95 62 91 80 91C98 91 108 95 108 104V124C108 135 96 142 80 142C64 142 52 135 52 124V104Z"
            fill={`url(#shell-${uid})`}
            stroke="#C9B4EE"
            strokeWidth="2"
          />
          {/* Minimalist loop emblem on chest */}
          <path
            d="M71 116C68.2 116 66 118 66 120.8C66 123.5 68.2 125.5 71 125.5C74.8 125.5 77 122 80 120.8C83 119.6 85.2 116 89 116"
            stroke="#6941A5"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="89" cy="116" r="2" fill="#6941A5" />

          {/* Compact academic tablet */}
          <g transform="rotate(-7 110 118)">
            <rect x="92" y="103" width="32" height="24" rx="5" fill="#24143D" stroke="#C9B4EE" strokeWidth="1.5" />
            <rect x="96" y="107" width="24" height="16" rx="2.5" fill="#F5F1FA" />
            <rect x="99" y="110.5" width="13" height="2" rx="1" fill="#6941A5" />
            <rect x="99" y="115" width="17" height="1.8" rx="0.9" fill="#C2ADE8" />
            <rect x="99" y="119" width="10" height="1.8" rx="0.9" fill="#C2ADE8" />
          </g>

          {/* Headset band */}
          <path d="M40 60C40 36 58 20 80 20C102 20 120 36 120 60" stroke="#382451" strokeWidth="5.5" strokeLinecap="round" />

          {/* Indicator antenna */}
          <line x1="80" y1="20" x2="80" y2="12" stroke="#6941A5" strokeWidth="3" strokeLinecap="round" />
          <circle cx="80" cy="11" r="4" fill={isThinking ? '#D97706' : '#6941A5'} />

          {/* Head */}
          <rect x="38" y="31" width="84" height="64" rx="28" fill={`url(#shell-${uid})`} stroke="#C9B4EE" strokeWidth="2" />
          <path d="M57 39C66 36 86 35 98 38" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />

          {/* Ear cups */}
          <rect x="29" y="52" width="13" height="24" rx="6.5" fill="#24143D" />
          <rect x="118" y="52" width="13" height="24" rx="6.5" fill="#24143D" />
          <circle cx="35.5" cy="64" r="2.2" fill="#D6BFFF" />
          <circle cx="124.5" cy="64" r="2.2" fill="#D6BFFF" />

          {/* Visor */}
          <rect x="48" y="44" width="64" height="38" rx="16" fill={`url(#visor-${uid})`} />

          {/* Eyes */}
          {isHappy ? (
            <>
              <path d="M60 63C62 58 68 58 70 63" stroke="#D6BFFF" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M90 63C92 58 98 58 100 63" stroke="#D6BFFF" strokeWidth="3.2" strokeLinecap="round" />
            </>
          ) : isThinking ? (
            <>
              <circle cx="65" cy="62" r="4.2" fill="#D6BFFF" />
              <rect x="89" y="60.5" width="11" height="3.2" rx="1.6" fill="#D6BFFF" />
            </>
          ) : (
            <>
              <g className="ll-mascot-eye">
                <ellipse cx="65" cy="62" rx="5" ry="5.8" fill="#FFFFFF" />
                <circle cx="66" cy="61.5" r="2.6" fill="#A78BFA" />
                <circle cx="67" cy="60.5" r="1" fill="#FFFFFF" />
              </g>
              <g className="ll-mascot-eye">
                <ellipse cx="95" cy="62" rx="5" ry="5.8" fill="#FFFFFF" />
                <circle cx="96" cy="61.5" r="2.6" fill="#A78BFA" />
                <circle cx="97" cy="60.5" r="1" fill="#FFFFFF" />
              </g>
            </>
          )}

          {/* Subtle expression */}
          {isThinking ? (
            <circle cx="80" cy="73" r="2.2" fill="#D6BFFF" />
          ) : (
            <path d="M74 71C76.5 74.2 83.5 74.2 86 71" stroke="#D6BFFF" strokeWidth="2.4" strokeLinecap="round" />
          )}
        </svg>
      </div>

      {showShadow && (
        <div className="rounded-full bg-[#24143D]/10 blur-[3px]" style={{ width: size * 0.42, height: size * 0.06 }} />
      )}

      {isThinking && (
        <div className="absolute -top-1 -right-1 flex items-center gap-1 rounded-full bg-white border border-[#EAE1F7] shadow-sm px-2 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6941A5] ll-typing-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#6941A5] ll-typing-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#6941A5] ll-typing-dot" />
        </div>
      )}
    </motion.div>
  );
}
