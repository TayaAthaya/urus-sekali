"use client";

import type { LangkahPeta } from "@/lib/schemas";
import { LangkahDetailCard } from "@/components/features/peta-urusan/LangkahDetailCard";

interface TimelineBerurutanProps {
  langkahList: readonly LangkahPeta[];
  selesaiById: Readonly<Record<string, boolean>>;
  onToggleSelesai: (prosedurId: string) => void;
  tanggalHariIniIso: string | null;
}

interface KelompokTahap {
  tahap: number;
  bisaParalel: boolean;
  items: LangkahPeta[];
}

function kelompokkanPerTahap(
  langkahList: readonly LangkahPeta[]
): KelompokTahap[] {
  const petaTahap = new Map<number, LangkahPeta[]>();

  for (const item of langkahList) {
    const daftar = petaTahap.get(item.tahap_urutan);
    if (daftar) {
      daftar.push(item);
    } else {
      petaTahap.set(item.tahap_urutan, [item]);
    }
  }

  return Array.from(petaTahap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([tahap, items]) => ({
      tahap,
      bisaParalel: items.length > 1 || items.some((i) => i.bisa_paralel),
      items,
    }));
}

export function TimelineBerurutan({
  langkahList,
  selesaiById,
  onToggleSelesai,
  tanggalHariIniIso,
}: TimelineBerurutanProps) {
  if (langkahList.length === 0) {
    return (
      <div className="surface-card rounded-lg p-6 text-center">
        <p className="text-base font-semibold text-[#111827]">
          Belum ada langkah urusan untuk kombinasi fakta ini.
        </p>
        <p className="mt-1 text-sm text-[#4b5563]">
          Coba buat rencana baru dan periksa kembali pilihan peristiwa atau
          status Anda.
        </p>
      </div>
    );
  }

  const kelompokList = kelompokkanPerTahap(langkahList);

  return (
    <div className="space-y-8">
      {kelompokList.map((kelompok) => (
        <section
          key={kelompok.tahap}
          aria-labelledby={`judul-tahap-${kelompok.tahap}`}
          className="space-y-3"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id={`judul-tahap-${kelompok.tahap}`}
              className="text-lg font-semibold text-[#111827]"
            >
              Tahap {kelompok.tahap}
            </h2>
            {kelompok.bisaParalel ? (
              <span className="inline-flex items-center rounded border border-[#1e40af]/25 bg-[#eff4ff] px-2.5 py-0.5 text-sm font-medium text-[#1e40af]">
                {kelompok.items.length} langkah ini bisa diurus bersamaan
              </span>
            ) : (
              <span className="text-sm text-[#4b5563]">
                Selesaikan tahap ini terlebih dahulu
              </span>
            )}
          </div>

          <div className="space-y-4">
            {kelompok.items.map((item) => (
              <LangkahDetailCard
                key={item.prosedur_id}
                langkah={item}
                selesai={Boolean(selesaiById[item.prosedur_id])}
                onToggleSelesai={onToggleSelesai}
                tanggalHariIniIso={tanggalHariIniIso}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
