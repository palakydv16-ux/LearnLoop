import { useId } from 'react';

export function Logo({ size = 34, dark = false, showTagline = false }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `llLogoBg-${uid}`;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6941A5" />
            <stop offset="1" stopColor="#382451" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill={`url(#${bgId})`} />
        <path
          d="M15.5 29.2C12.5 29.2 10.2 26.9 10.2 24C10.2 21.1 12.5 18.8 15.5 18.8C19 18.8 21.8 22.1 24 24C26.2 25.9 29 29.2 32.5 29.2C35.5 29.2 37.8 26.9 37.8 24C37.8 21.1 35.5 18.8 32.5 18.8C29 18.8 26.2 22.1 24 24"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle cx="32.5" cy="18.8" r="2.1" fill="#D6BFFF" />
      </svg>
      <div className="leading-tight">
        <span
          className={`font-display font-bold tracking-tight block ${
            dark ? 'text-white' : 'text-[#24143D]'
          }`}
          style={{ fontSize: Math.round(size * 0.52) }}
        >
          Learn<span className={dark ? 'text-[#D6BFFF]' : 'text-[#6941A5]'}>Loop</span>
        </span>
        {showTagline && (
          <span
            className={`text-[10px] font-medium tracking-wider uppercase block ${
              dark ? 'text-[#D6BFFF]/80' : 'text-[#6941A5]/80'
            }`}
          >
            Learn · Practice · Grow
          </span>
        )}
      </div>
    </div>
  );
}
