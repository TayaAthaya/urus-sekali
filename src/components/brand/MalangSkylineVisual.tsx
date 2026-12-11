import React from 'react';

export function MalangSkylineVisual({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 560 220"
      width="100%"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Ilustrasi siluet Tugu Malang dan Balai Kota Malang"
      className={className}
    >
      {/* Horizon line */}
      <line
        x1="0"
        y1="196"
        x2="560"
        y2="196"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />

      {/* Gedung Balai Kota Malang (kiri) */}
      <g stroke="#94A3B8" strokeWidth="1.4" fill="#F8FAFC">
        <rect x="44" y="122" width="164" height="74" rx="2" />
        <path d="M36 122L126 88L216 122H36Z" fill="#EFF4FF" />
        <rect x="108" y="64" width="36" height="24" rx="1" />
        <path d="M104 64L126 48L148 64H104Z" fill="#DBEAFE" />
        {/* Pilar & jendela */}
        <rect x="64" y="140" width="16" height="26" rx="1" />
        <rect x="92" y="140" width="16" height="26" rx="1" />
        <rect x="144" y="140" width="16" height="26" rx="1" />
        <rect x="172" y="140" width="16" height="26" rx="1" />
        <rect x="116" y="146" width="20" height="50" rx="2" fill="#DBEAFE" />
      </g>

      {/* Monumen Tugu Malang (tengah) */}
      <g>
        {/* Kolam & tangga dasar */}
        <rect
          x="248"
          y="182"
          width="112"
          height="14"
          rx="2"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="1.3"
        />
        <rect
          x="270"
          y="170"
          width="68"
          height="12"
          rx="1"
          fill="#F1F5F9"
          stroke="#94A3B8"
          strokeWidth="1.3"
        />
        {/* Badan Tugu */}
        <path
          d="M294 170L299 58H309L314 170H294Z"
          fill="#FFFFFF"
          stroke="#1D4ED8"
          strokeWidth="1.6"
        />
        {/* Puncak runcing Tugu */}
        <path
          d="M299 58L304 28L309 58H299Z"
          fill="#1D4ED8"
        />
        {/* Ornamen puncak */}
        <circle cx="304" cy="24" r="3" fill="#1D4ED8" />
        <line
          x1="296"
          y1="84"
          x2="312"
          y2="84"
          stroke="#1D4ED8"
          strokeWidth="1.4"
        />
        <line
          x1="295"
          y1="112"
          x2="313"
          y2="112"
          stroke="#93C5FD"
          strokeWidth="1.4"
        />
      </g>

      {/* Gedung layanan publik modern (kanan) */}
      <g stroke="#94A3B8" strokeWidth="1.4" fill="#F8FAFC">
        <rect x="392" y="106" width="124" height="90" rx="3" />
        <rect x="408" y="122" width="38" height="16" rx="1" fill="#EFF4FF" />
        <rect x="460" y="122" width="38" height="16" rx="1" fill="#EFF4FF" />
        <rect x="408" y="148" width="38" height="16" rx="1" fill="#EFF4FF" />
        <rect x="460" y="148" width="38" height="16" rx="1" fill="#EFF4FF" />
        <rect x="438" y="174" width="32" height="22" rx="1" fill="#DBEAFE" />
      </g>

      {/* Siluet pepohonan alun-alun */}
      <g fill="#E2E8F0">
        <circle cx="236" cy="184" r="12" />
        <circle cx="372" cy="184" r="12" />
        <circle cx="532" cy="184" r="12" />
        <circle cx="24" cy="184" r="12" />
      </g>
    </svg>
  );
}
