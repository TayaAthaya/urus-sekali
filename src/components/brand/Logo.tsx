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
        <rect x="2" y="2" width="24" height="24" rx="6.5" fill="#1D4ED8" />
        <path
          d="M7.6 7.4H11.2V14.6A2.8 2.8 0 0 0 16.8 14.6V10.7L14.2 12.5V9.6L17.4 7.4H20.4V14.6A6.4 6.4 0 0 1 7.6 14.6V7.4Z"
          fill="#FFFFFF"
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
