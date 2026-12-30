import { motion } from 'framer-motion';

/**
 * Animated Loop AI Mascot — friendly, futuristic 3D-inspired study companion.
 * States: "idle" | "thinking" | "happy" | "celebrate" | "waving"
 */
export function LoopMascot({ size = 120, state = 'idle', className = '', showShadow = true }) {
  const isThinking = state === 'thinking';
  const isCelebrate = state === 'celebrate' || state === 'happy';

  return (
    <motion.div
      className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}
      style={{ width: size, height: size * 1.06 }}
      whileHover={{ scale: 1.06, rotate: [0, -2, 2, 0] }}
      transition={{ duration: 0.35 }}
      role="img"
      aria-label={`Loop AI mascot (${state})`}
    >
      <div className={`w-full h-full ${isThinking ? 'll-mascot-think' : 'll-mascot-float'}`}>
        <svg viewBox="0 0 180 185" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
          <defs>
            <linearGradient id="mBodyGrad" x1="48" y1="30" x2="132" y2="148" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.6" stopColor="#F5F1FA" />
              <stop offset="1" stopColor="#DDD0F5" />
            </linearGradient>
            <linearGradient id="mHeadGrad" x1="50" y1="24" x2="130" y2="108" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.72" stopColor="#F5F1FA" />
              <stop offset="1" stopColor="#D6BFFF" />
            </linearGradient>
            <linearGradient id="mVisorGrad" x1="56" y1="54" x2="124" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#24143D" />
              <stop offset="1" stopColor="#3E2563" />
            </linearGradient>
            <linearGradient id="mPurpleGrad" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#7C52BF" />
              <stop offset="1" stopColor="#382451" />
            </linearGradient>
            <linearGradient id="mTabletGrad" x1="94" y1="112" x2="138" y2="146" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6941A5" />
              <stop offset="1" stopColor="#24143D" />
            </linearGradient>
            <radialGradient id="mAura" cx="50%" cy="50%" r="50%">
              <stop stopColor="#D6BFFF" stopOpacity="0.65" />
              <stop offset="1" stopColor="#D6BFFF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft ambient halo */}
          <circle cx="90" cy="90" r="76" fill="url(#mAura)" />

          {/* Floating sparkles */}
          <g className="ll-mascot-sparkle-1">
            <path d="M28 48L30.5 54L36.5 56.5L30.5 59L28 65L25.5 59L19.5 56.5L25.5 54L28 48Z" fill="#6941A5" />
          </g>
          <g className="ll-mascot-sparkle-2">
            <path d="M150 40L152.2 45L157.2 47.2L152.2 49.4L150 54.4L147.8 49.4L142.8 47.2L147.8 45L150 40Z" fill="#9A72D9" />
          </g>
          <g className="ll-mascot-sparkle-3">
            <circle cx="144" cy="112" r="3.5" fill="#D6BFFF" />
            <circle cx="34" cy="118" r="2.8" fill="#6941A5" opacity="0.6" />
          </g>

          {/* Celebrate extra stars */}
          {isCelebrate && (
            <g>
              <path d="M90 6L92.5 12L98.5 14.5L92.5 17L90 23L87.5 17L81.5 14.5L87.5 12L90 6Z" fill="#D97706" />
              <circle cx="52" cy="24" r="3.5" fill="#6941A5" />
              <circle cx="128" cy="22" r="3.2" fill="#EC4899" />
            </g>
          )}

          {/* Left arm (waves occasionally!) */}
          <g className={isCelebrate ? '' : 'll-mascot-arm-wave'}>
            <path
              d="M52 118C38 118 29 108 32 97C35 89 45 92 48 100C50 106 54 109 60 111"
              fill="url(#mBodyGrad)"
              stroke="#C9B4EE"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="33" cy="96" r="5.5" fill="#FFFFFF" stroke="#C9B4EE" strokeWidth="1.5" />
          </g>

          {/* Lower body torso */}
          <path
            d="M58 112C58 102 68 98 90 98C112 98 122 102 122 112V138C122 153 108 162 90 162C72 162 58 153 58 138V112Z"
            fill="url(#mBodyGrad)"
            stroke="#C9B4EE"
            strokeWidth="2.2"
          />

          {/* Chest loop emblem */}
          <path
            d="M78 126C74.5 126 72 128.5 72 132C72 135.5 74.5 138 78 138C82.5 138 85 133.5 87.5 132C90 130.5 92.5 126 97 126"
            stroke="#6941A5"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="97" cy="126" r="2.2" fill="#6941A5" opacity="0.75" />

          {/* Tiny glowing study tablet / book in right hand */}
          <g transform="rotate(-10 120 130)">
            <rect x="98" y="114" width="38" height="30" rx="6" fill="url(#mTabletGrad)" stroke="#D6BFFF" strokeWidth="2" />
            <rect x="103" y="119" width="28" height="20" rx="3" fill="#F5F1FA" />
            <rect x="106" y="123" width="16" height="2.6" rx="1.3" fill="#6941A5" />
            <rect x="106" y="128.5" width="22" height="2.2" rx="1.1" fill="#C2ADE8" />
            <rect x="106" y="133.5" width="14" height="2.2" rx="1.1" fill="#C2ADE8" />
            <circle cx="127" cy="124" r="2.2" fill="#22C55E" />
          </g>

          {/* Right hand holding tablet */}
          <circle cx="100" cy="133" r="6" fill="#FFFFFF" stroke="#C9B4EE" strokeWidth="1.8" />

          {/* Headphones band */}
          <path
            d="M46 66C46 39 66 22 90 22C114 22 134 39 134 66"
            stroke="#382451"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M48 64C48 40 67 24 90 24C113 24 132 40 132 64"
            stroke="#6941A5"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Antenna with glowing orb */}
          <line x1="90" y1="22" x2="90" y2="12" stroke="#6941A5" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="90" cy="11" r="5" fill={isThinking ? '#F59E0B' : '#D6BFFF'} stroke="#6941A5" strokeWidth="2" />

          {/* Head shell */}
          <rect
            x="44"
            y="34"
            width="92"
            height="72"
            rx="34"
            fill="url(#mHeadGrad)"
            stroke="#C9B4EE"
            strokeWidth="2.2"
          />

          {/* Soft gloss highlight on head */}
          <path
            d="M66 43C74 39 94 38 108 42"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Headphone ear cups */}
          <rect x="33" y="57" width="16" height="28" rx="8" fill="url(#mPurpleGrad)" stroke="#D6BFFF" strokeWidth="1.8" />
          <rect x="131" y="57" width="16" height="28" rx="8" fill="url(#mPurpleGrad)" stroke="#D6BFFF" strokeWidth="1.8" />
          <circle cx="41" cy="71" r="3" fill="#D6BFFF" />
          <circle cx="139" cy="71" r="3" fill="#D6BFFF" />

          {/* Dark purple face visor */}
          <rect x="54" y="48" width="72" height="44" rx="20" fill="url(#mVisorGrad)" />
          <path d="M65 55C73 51 86 51 95 53" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.22" />

          {/* Expressive eyes */}
          {isCelebrate ? (
            <>
              <path d="M67 70C69 64 77 64 79 70" stroke="#D6BFFF" strokeWidth="4" strokeLinecap="round" />
              <path d="M101 70C103 64 111 64 113 70" stroke="#D6BFFF" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : isThinking ? (
            <>
              <circle cx="74" cy="69" r="5" fill="#D6BFFF" />
              <circle cx="76" cy="67" r="1.8" fill="#FFFFFF" />
              <rect x="100" y="67.5" width="12" height="3.8" rx="1.9" fill="#D6BFFF" />
            </>
          ) : (
            <>
              <g className="ll-mascot-eye">
                <ellipse cx="74" cy="69" rx="6.2" ry="7.2" fill="#FFFFFF" />
                <circle cx="75.5" cy="68.5" r="3.4" fill="#A78BFA" />
                <circle cx="76.5" cy="67" r="1.4" fill="#FFFFFF" />
              </g>
              <g className="ll-mascot-eye">
                <ellipse cx="106" cy="69" rx="6.2" ry="7.2" fill="#FFFFFF" />
                <circle cx="107.5" cy="68.5" r="3.4" fill="#A78BFA" />
                <circle cx="108.5" cy="67" r="1.4" fill="#FFFFFF" />
              </g>
            </>
          )}

          {/* Friendly cheek blushes */}
          <ellipse cx="64" cy="77" rx="4.2" ry="2.2" fill="#D6BFFF" opacity="0.35" />
          <ellipse cx="116" cy="77" rx="4.2" ry="2.2" fill="#D6BFFF" opacity="0.35" />

          {/* Mouth */}
          {isThinking ? (
            <circle cx="90" cy="81" r="2.8" fill="#D6BFFF" />
          ) : (
            <path
              d="M82 79C85 83.5 95 83.5 98 79"
              stroke="#D6BFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      {/* Subtle floating shadow beneath mascot */}
      {showShadow && (
        <div
          className="rounded-full bg-[#24143D]/12 blur-[3px] -mt-2"
          style={{ width: size * 0.46, height: size * 0.08 }}
        />
      )}

      {/* Thinking bubble indicator */}
      {isThinking && (
        <div className="absolute -top-1 -right-2 flex items-center gap-1 rounded-full bg-white border border-[#D6BFFF] shadow-md px-2.5 py-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6941A5] ll-typing-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#6941A5] ll-typing-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#6941A5] ll-typing-dot" />
        </div>
      )}
    </motion.div>
  );
}
