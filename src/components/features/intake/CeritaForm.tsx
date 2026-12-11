"use client";

import type { FormEvent } from "react";

const CONTOH_CERITA: readonly {
  label: string;
  teks: string;
}[] = [
  {
    label: "Kematian pensiunan guru (Lowokwaru)",
    teks: "Ayah saya meninggal minggu lalu, beliau pensiunan guru, domisili Lowokwaru",
  },
  {
    label: "Kelahiran anak pertama (Blimbing)",
    teks: "Anak saya baru lahir 3 hari lalu di Malang, domisili Kecamatan Blimbing, kami peserta BPJS Kesehatan",
  },
  {
    label: "Pindah domisili antar kota (Klojen)",
    teks: "Saya baru pindah domisili dari luar kota ke Kecamatan Klojen minggu ini dan ingin urus KK, KTP, serta faskes BPJS",
  },
];

interface CeritaFormProps {
  cerita: string;
  onCeritaChange: (nilai: string) => void;
  onSubmit: () => void;
  sedangMemproses: boolean;
  pesanError: string | null;
}

export function CeritaForm({
  cerita,
  onCeritaChange,
  onSubmit,
  sedangMemproses,
  pesanError,
}: CeritaFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="surface-card rounded-lg p-5 sm:p-6"
      noValidate
    >
      <div className="space-y-2">
        <label
          htmlFor="cerita-warga"
          className="block text-base font-semibold text-[#111827]"
        >
          Ceritakan situasi Anda dengan bahasa sehari-hari
        </label>
        <p id="cerita-bantuan" className="text-sm text-[#4b5563]">
          Sebutkan peristiwa yang terjadi, perkiraan waktu, dan kecamatan Anda
          di Kota Malang. Jangan tuliskan NIK, nomor KTP, atau nomor KK.
        </p>
      </div>

      <div className="mt-3">
        <textarea
          id="cerita-warga"
          name="cerita"
          rows={4}
          value={cerita}
          onChange={(event) => onCeritaChange(event.target.value)}
          disabled={sedangMemproses}
          aria-describedby={
            pesanError ? "cerita-bantuan cerita-error" : "cerita-bantuan"
          }
          aria-invalid={pesanError ? true : undefined}
          placeholder="Contoh: Ayah saya meninggal minggu lalu, beliau pensiunan guru, domisili Lowokwaru"
          className="block w-full rounded-md border border-[#64748b] bg-white px-3.5 py-3 text-base leading-relaxed text-[#111827] placeholder:text-[#4b5563] disabled:bg-[#eceff4] disabled:text-[#4b5563]"
        />
      </div>

      {pesanError ? (
        <div
          id="cerita-error"
          role="alert"
          className="mt-3 rounded-md border border-[#b91c1c]/30 bg-[#fef2f2] px-3.5 py-2.5 text-sm font-medium text-[#b91c1c]"
        >
          {pesanError}
        </div>
      ) : null}

      <div className="mt-4">
        <p className="text-sm font-medium text-[#374151]">
          Atau klik contoh cerita untuk mencoba langsung:
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {CONTOH_CERITA.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={sedangMemproses}
              onClick={() => onCeritaChange(item.teks)}
              className="min-h-11 rounded-md border border-[#64748b] bg-[#f5f7fa] px-3 py-2 text-left text-sm font-medium text-[#111827] transition-colors hover:bg-[#eff4ff] hover:text-[#1e40af] active:bg-[#dbeafe] disabled:opacity-60"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={sedangMemproses}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#1d4ed8] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#1e40af] active:bg-[#1e3a8a] disabled:bg-[#64748b] sm:w-auto"
        >
          {sedangMemproses
            ? "Memahami cerita Anda..."
            : "Periksa Fakta Cerita"}
        </button>
        <span className="text-sm text-[#4b5563] tabular-nums">
          {cerita.trim().length} / 2000 karakter
        </span>
      </div>
    </form>
  );
}
