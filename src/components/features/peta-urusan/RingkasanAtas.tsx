"use client";

import { useState } from "react";
import type { Fakta, PetaUrusan } from "@/lib/schemas";
import { LABEL_PERISTIWA } from "@/components/features/klarifikasi/opsi-fakta";
import {
  formatInfoTenggatTampilan,
  formatTanggalIndonesia,
} from "@/components/features/peta-urusan/format-peta";

interface RingkasanAtasProps {
  fakta: Fakta;
  ringkasan: PetaUrusan["ringkasan"];
  dibuatPada: string;
  tanggalHariIniIso: string | null;
}

export function RingkasanAtas({
  fakta,
  ringkasan,
  dibuatPada,
  tanggalHariIniIso,
}: RingkasanAtasProps) {
  const [statusSalin, setStatusSalin] = useState<string | null>(null);

  const infoTenggat = formatInfoTenggatTampilan(
    ringkasan.tenggat_terdekat,
    tanggalHariIniIso
  );

  async function handleSalinTautan() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatusSalin("Tautan progres berhasil disalin.");
    } catch {
      setStatusSalin(
        "Gagal menyalin otomatis. Salin alamat halaman ini dari bilah alamat browser."
      );
    }
  }

  const kelasKartuTenggat =
    infoTenggat.status === "lewat"
      ? "border-[#b91c1c]/35 bg-[#fef2f2]"
      : infoTenggat.status === "mendesak"
        ? "border-[#92400e]/35 bg-[#fef3c7]"
        : "border-[#111827]/12 bg-white";

  const kelasTeksStatusTenggat =
    infoTenggat.status === "lewat"
      ? "text-[#b91c1c]"
      : infoTenggat.status === "mendesak"
        ? "text-[#92400e]"
        : "text-[#166534]";

  return (
    <section
      aria-labelledby="judul-peta-urusan"
      className="surface-card space-y-5 rounded-lg p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#1e40af]">
            Peta Urusan Kota Malang
          </p>
          <h1
            id="judul-peta-urusan"
            className="text-[clamp(1.5rem,3.5vw,2rem)] font-semibold leading-tight text-[#111827]"
          >
            {LABEL_PERISTIWA[fakta.peristiwa]}
            {fakta.kecamatan_malang
              ? `, Kecamatan ${fakta.kecamatan_malang}`
              : ""}
          </h1>
          <p className="text-sm text-[#4b5563]">
            Disusun pada {formatTanggalIndonesia(dibuatPada.slice(0, 10))}.
            Simpan tautan halaman ini untuk membuka progres kapan saja.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSalinTautan}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#eff4ff] hover:text-[#1e40af] active:bg-[#dbeafe]"
        >
          Salin Tautan Progres
        </button>
      </div>

      <div aria-live="polite" className="min-h-5 text-sm font-medium text-[#166534]">
        {statusSalin ?? ""}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-[#111827]/12 bg-[#f5f7fa] p-4">
          <p className="text-sm text-[#4b5563]">Jumlah urusan</p>
          <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[#111827]">
            {ringkasan.total_urusan}
            <span className="ml-1.5 font-sans text-sm font-normal text-[#374151]">
              langkah
            </span>
          </p>
        </div>

        <div className="rounded-md border border-[#111827]/12 bg-[#f5f7fa] p-4">
          <p className="text-sm text-[#4b5563]">Jumlah instansi</p>
          <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[#111827]">
            {ringkasan.total_instansi}
            <span className="ml-1.5 font-sans text-sm font-normal text-[#374151]">
              kantor/layanan
            </span>
          </p>
        </div>

        <div className={`rounded-md border p-4 ${kelasKartuTenggat}`}>
          <p className="text-sm text-[#4b5563]">Tenggat terdekat</p>
          <p className="mt-1 text-base font-semibold text-[#111827]">
            {infoTenggat.tanggalTampil}
          </p>
          {infoTenggat.labelSisaHari ? (
            <p className={`mt-0.5 text-sm font-semibold ${kelasTeksStatusTenggat}`}>
              {infoTenggat.labelSisaHari}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
