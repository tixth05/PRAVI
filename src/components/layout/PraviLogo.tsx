import React from 'react';

interface PraviLogoProps {
  className?: string;
  showSubtitle?: boolean;
  lightMode?: boolean;
}

export function PraviLogo({ className = '', showSubtitle = true, lightMode = false }: PraviLogoProps) {
  const primaryColor = lightMode ? '#FFFFFF' : '#17365D';
  const accentColor = '#D99A2B';
  const subtitleColor = lightMode ? '#D8DEE6' : '#5E6B7A';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Infrastructure Node & Arch Symbol */}
      <svg
        width="40"
        height="40"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="44" height="44" rx="8" fill={lightMode ? '#102A43' : '#F5F7FA'} />
        {/* Bridge Arch & Pier Geometry */}
        <path
          d="M8 32C12 24 18 19 22 19C26 19 32 24 36 32"
          stroke={primaryColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Road Deck */}
        <path
          d="M6 19H38"
          stroke={primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Coordinated Node Points */}
        <circle cx="14" cy="19" r="2.5" fill={accentColor} />
        <circle cx="22" cy="19" r="2.5" fill={accentColor} />
        <circle cx="30" cy="19" r="2.5" fill={accentColor} />
        {/* Foundation Nodes */}
        <circle cx="8" cy="32" r="2" fill={primaryColor} />
        <circle cx="22" cy="10" r="3" fill={accentColor} />
        <path
          d="M22 13V19"
          stroke={accentColor}
          strokeWidth="2"
          strokeDasharray="2 2"
        />
        <circle cx="36" cy="32" r="2" fill={primaryColor} />
      </svg>

      <div className="flex flex-col justify-center">
        <div className="flex items-baseline gap-1.5 leading-none">
          <span
            className="text-xl font-bold tracking-tight"
            style={{ color: primaryColor }}
          >
            PRAVI
          </span>
          <span
            className="text-sm font-medium tracking-wide uppercase"
            style={{ color: accentColor }}
          >
            Research
          </span>
        </div>
        {showSubtitle && (
          <span
            className="text-[12px] font-normal tracking-tight mt-0.5"
            style={{ color: subtitleColor }}
          >
            Infrastructure Project &amp; Coordination Platform
          </span>
        )}
      </div>
    </div>
  );
}
