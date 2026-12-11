"use client";

import type { PeristiwaId } from "@/lib/schemas";
import { OPSI_PERISTIWA } from "@/components/features/klarifikasi/opsi-fakta";

interface PintasanPeristiwaProps {
  onPilihPeristiwa: (peristiwa: PeristiwaId) => void;
  disabled?: boolean;
}

export function PintasanPeristiwa({
  onPilihPeristiwa,
  disabled = false,
}: PintasanPeristiwaProps) {
  return (
    <section aria-labelledby="judul-pintasan" className="space-y-3">
      <div>
        <h2
          id="judul-pintasan"
          className="text-lg font-semibold text-[#111827]"
        >
          Atau pilih langsung peristiwa hidup Anda
        </h2>
        <p className="mt-1 text-sm text-[#4b5563]">
          Tanpa perlu mengetik panjang, langsung isi beberapa pilihan singkat
          untuk Kota Malang.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
        {OPSI_PERISTIWA.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => onPilihPeristiwa(item.id)}
            className="surface-card flex min-h-16 flex-col items-start justify-center rounded-lg border border-[#64748b] p-4 text-left transition-colors hover:border-[#1d4ed8] hover:bg-[#eff4ff] active:bg-[#dbeafe] disabled:opacity-60"
          >
            <span className="text-base font-semibold text-[#111827]">
              {item.nama}
            </span>
            <span className="mt-1 text-sm leading-snug text-[#374151]">
              {item.ringkasan}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
