'use client';

import React from 'react';
import { Loader2, Mic, MicOff } from 'lucide-react';

interface VoiceInputButtonProps {
  didukung: boolean;
  sedangMerekam: boolean;
  sedangMemproses: boolean;
  onToggle: () => void;
}

export function VoiceInputButton({
  didukung,
  sedangMerekam,
  sedangMemproses,
  onToggle,
}: VoiceInputButtonProps) {
  if (!didukung) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={sedangMemproses}
      aria-pressed={sedangMerekam}
      aria-label={
        sedangMemproses
          ? 'Sedang memproses suara'
          : sedangMerekam
            ? 'Hentikan rekaman suara'
            : 'Mulai cerita menggunakan suara'
      }
      className={`inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-[13px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-70 ${
        sedangMerekam
          ? 'border border-[#dc2626]/30 bg-[#fef2f2] text-[#dc2626] hover:bg-[#fee2e2]'
          : 'border border-slate-200/80 bg-white text-[#111827] hover:border-[#1d4ed8]/40 hover:bg-[#eff4ff] hover:text-[#1d4ed8]'
      }`}
    >
      {sedangMemproses ? (
        <>
          <Loader2
            size={15}
            strokeWidth={1.5}
            className="animate-spin text-[#1d4ed8]"
          />
          <span>Memproses...</span>
        </>
      ) : sedangMerekam ? (
        <>
          <span
            className="h-2 w-2 rounded-full bg-[#dc2626] animate-pulse"
            aria-hidden="true"
          />
          <MicOff size={15} strokeWidth={1.5} />
          <span>Berhenti</span>
        </>
      ) : (
        <>
          <Mic size={15} strokeWidth={1.5} className="text-[#1d4ed8]" />
          <span>Cerita via Suara</span>
        </>
      )}
    </button>
  );
}
