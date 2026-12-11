"use client";

import { useState } from "react";
import type { BerkasSekaliJalan } from "@/lib/schemas";

interface DaftarBerkasSekaliJalanProps {
  berkasList: readonly BerkasSekaliJalan[];
}

export function DaftarBerkasSekaliJalan({
  berkasList,
}: DaftarBerkasSekaliJalanProps) {
  const [terbuka, setTerbuka] = useState(true);

  if (berkasList.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="judul-berkas-sekali-jalan"
      className="surface-card rounded-lg p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id="judul-berkas-sekali-jalan"
            className="text-lg font-semibold text-[#111827]"
          >
            Daftar Berkas Sekali Jalan
          </h2>
          <p className="text-sm text-[#4b5563]">
            Berkas yang perlu Anda siapkan dikelompokkan per instansi agar tidak
            bolak-balik.
          </p>
        </div>

        <button
          type="button"
          aria-expanded={terbuka}
          aria-controls="panel-berkas-sekali-jalan"
          onClick={() => setTerbuka((sebelum) => !sebelum)}
          className="min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
        >
          {terbuka ? "Sembunyikan Daftar" : "Tampilkan Daftar"}
        </button>
      </div>

      {terbuka ? (
        <div
          id="panel-berkas-sekali-jalan"
          className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {berkasList.map((kelompok) => (
            <div
              key={kelompok.instansi_nama}
              className="rounded-md border border-[#111827]/12 bg-[#f5f7fa] p-4"
            >
              <h3 className="text-base font-semibold text-[#111827]">
                {kelompok.instansi_nama}
              </h3>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#374151]">
                {kelompok.dokumen_gabungan.map((dokumen) => (
                  <li key={dokumen}>{dokumen}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
