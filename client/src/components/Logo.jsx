export function Logo({ size = 36, dark = false, showTagline = false }) {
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
          <linearGradient id="llLogoBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6941A5" />
            <stop offset="1" stopColor="#382451" />
          </linearGradient>
          <linearGradient id="llLogoRing" x1="10" y1="14" x2="38" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#D6BFFF" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill="url(#llLogoBg)" />
        {/* Infinity / continuous learning loop mark */}
        <path
          d="M15.5 29.5C12.46 29.5 10 27.04 10 24C10 20.96 12.46 18.5 15.5 18.5C19.2 18.5 21.8 22 24 24C26.2 26 28.8 29.5 32.5 29.5C35.54 29.5 38 27.04 38 24C38 20.96 35.54 18.5 32.5 18.5C28.8 18.5 26.2 22 24 24"
          stroke="url(#llLogoRing)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <circle cx="32.5" cy="18.5" r="2.2" fill="#FFFFFF" />
        <path d="M24 11L25.1 13.8L28 14.9L25.1 16L24 18.8L22.9 16L20 14.9L22.9 13.8L24 11Z" fill="#D6BFFF" opacity="0.9" />
      </svg>
      <div className="leading-tight">
        <span
          className={`font-display font-extrabold tracking-tight block ${
            dark ? 'text-white' : 'text-[#24143D]'
          }`}
          style={{ fontSize: Math.round(size * 0.52) }}
        >
          Learn<span className={dark ? 'text-[#D6BFFF]' : 'text-[#6941A5]'}>Loop</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-wide block ${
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
