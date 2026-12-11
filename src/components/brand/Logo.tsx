import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className = '', showText = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M14 2.5L4.5 6.3V13.4C4.5 19.3 8.55 24.45 14 25.8C19.45 24.45 23.5 19.3 23.5 13.4V6.3L14 2.5Z"
          fill="#1D4ED8"
        />
        <path
          d="M10.2 14.3L12.7 16.8L18.1 11.4"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#111827]">
          UrusSekali
        </span>
      )}
    </span>
  );
}
