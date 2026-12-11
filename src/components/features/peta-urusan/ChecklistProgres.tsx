"use client";

import { useState } from "react";
import type { LangkahPeta } from "@/lib/schemas";
import { LangkahDetailCard } from "@/components/features/peta-urusan/LangkahDetailCard";
import { formatInfoTenggatTampilan } from "@/components/features/peta-urusan/format-peta";

interface ChecklistProgresProps {
  langkahList: readonly LangkahPeta[];
  selesaiById: Readonly<Record<string, boolean>>;
  onToggleSelesai: (prosedurId: string) => void;
  tanggalHariIniIso: string | null;
}

export function ChecklistProgres({
  langkahList,
  selesaiById,
  onToggleSelesai,
  tanggalHariIniIso,
}: ChecklistProgresProps) {
  const [detailTerbukaId, setDetailTerbukaId] = useState<string | null>(null);

  if (langkahList.length === 0) {
    return (
      <div className="surface-card rounded-lg p-6 text-center">
        <p className="text-base font-semibold text-[#111827]">
          Belum ada daftar langkah yang bisa dicentang.
        </p>
      </div>
    );
  }

  const totalLangkah = langkahList.length;
  const jumlahSelesai = langkahList.filter(
    (item) => selesaiById[item.prosedur_id]
  ).length;
  const persen = Math.round((jumlahSelesai / totalLangkah) * 100);

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="judul-progres-keseluruhan"
        className="surface-card rounded-lg p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="judul-progres-keseluruhan"
            className="text-base font-semibold text-[#111827]"
          >
            Progres penyelesaian urusan
          </h2>
          <p className="font-mono-tabular text-sm font-semibold text-[#111827]">
            {jumlahSelesai} dari {totalLangkah} selesai ({persen}%)
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Progres penyelesaian langkah Peta Urusan"
          aria-valuemin={0}
          aria-valuemax={totalLangkah}
          aria-valuenow={jumlahSelesai}
          className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#eceff4]"
        >
          <div
            className="h-full rounded-full bg-[#1d4ed8] transition-[width] duration-200"
            style={{ width: `${persen}%` }}
          />
        </div>

        <p className="mt-2.5 text-sm text-[#4b5563]">
          Centang langkah yang sudah selesai. Progres tersimpan otomatis di
          perangkat ini untuk tautan rencana Anda.
        </p>
      </section>

      <ul className="space-y-3">
        {langkahList.map((langkah) => {
          const selesai = Boolean(selesaiById[langkah.prosedur_id]);
          const checkboxId = `cek-langkah-${langkah.prosedur_id}`;
          const detailTerbuka = detailTerbukaId === langkah.prosedur_id;
          const infoTenggat = formatInfoTenggatTampilan(
            langkah.tenggat_tanggal,
            tanggalHariIniIso
          );

          return (
            <li
              key={langkah.prosedur_id}
              className={`surface-card rounded-lg p-4 transition-colors ${
                selesai ? "border-[#166534]/40 bg-[#f9fefb]" : ""
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <label
                  htmlFor={checkboxId}
                  className="flex min-h-11 flex-1 items-start gap-3.5"
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={selesai}
                    onChange={() => onToggleSelesai(langkah.prosedur_id)}
                    className="mt-0.5 h-6 w-6 shrink-0 rounded border-2 border-[#64748b] accent-[#1d4ed8]"
                  />
                  <span className="min-w-0 space-y-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-[#1e40af]">
                        Tahap {langkah.tahap_urutan}
                      </span>
                      {langkah.bersifat_kondisional ? (
                        <span className="rounded border border-[#92400e]/35 bg-[#fef3c7] px-2 py-0.5 text-xs font-semibold text-[#92400e]">
                          Kondisional
                        </span>
                      ) : null}
                      {selesai ? (
                        <span className="rounded border border-[#166534]/35 bg-[#ecfdf3] px-2 py-0.5 text-xs font-semibold text-[#166534]">
                          Selesai
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={`block text-base font-semibold leading-snug ${
                        selesai
                          ? "text-[#374151] line-through"
                          : "text-[#111827]"
                      }`}
                    >
                      {langkah.nama}
                    </span>
                    <span className="block text-sm text-[#4b5563]">
                      {langkah.instansi.nama}
                      {infoTenggat.labelSisaHari
                        ? ` | ${infoTenggat.tanggalTampil} (${infoTenggat.labelSisaHari})`
                        : langkah.tenggat_tanggal
                          ? ` | Batas: ${infoTenggat.tanggalTampil}`
                          : ""}
                    </span>
                  </span>
                </label>

                <button
                  type="button"
                  aria-expanded={detailTerbuka}
                  onClick={() =>
                    setDetailTerbukaId(
                      detailTerbuka ? null : langkah.prosedur_id
                    )
                  }
                  className="min-h-11 shrink-0 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
                >
                  {detailTerbuka ? "Tutup Detail" : "Lihat Detail"}
                </button>
              </div>

              {detailTerbuka ? (
                <div className="mt-4 border-t border-[#111827]/12 pt-4">
                  <LangkahDetailCard
                    langkah={langkah}
                    selesai={selesai}
                    tanggalHariIniIso={tanggalHariIniIso}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
