"use client";

import type {
  Fakta,
  JawabanTriState,
  JenisPernikahan,
  JenisPindah,
  KecamatanMalang,
  StatusPegawai,
} from "@/lib/schemas";
import type { PertanyaanKlarifikasi } from "@/lib/rule-engine/types";
import { getTanggalRelatifWibIso } from "@/components/features/klarifikasi/opsi-fakta";

interface PertanyaanKlarifikasiListProps {
  pertanyaanList: readonly PertanyaanKlarifikasi[];
  fakta: Fakta;
  onChangeFakta: (faktaBaru: Fakta) => void;
  disabled?: boolean;
}

export function PertanyaanKlarifikasiList({
  pertanyaanList,
  fakta,
  onChangeFakta,
  disabled = false,
}: PertanyaanKlarifikasiListProps) {
  if (pertanyaanList.length === 0) {
    return (
      <section className="surface-card rounded-lg p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-[#111827]">
          Semua fakta dasar sudah lengkap
        </h2>
        <p className="mt-1 text-sm text-[#374151]">
          Anda bisa langsung menyusun Peta Urusan atau mengubah fakta di atas
          bila perlu.
        </p>
      </section>
    );
  }

  function pilihNilai(field: PertanyaanKlarifikasi["field"], value: string) {
    switch (field) {
      case "tanggal_kejadian":
        onChangeFakta({ ...fakta, tanggal_kejadian: value || null });
        break;
      case "kecamatan_malang":
        onChangeFakta({
          ...fakta,
          kecamatan_malang: value as KecamatanMalang,
        });
        break;
      case "status_pegawai":
        onChangeFakta({ ...fakta, status_pegawai: value as StatusPegawai });
        break;
      case "peserta_bpjs_kesehatan":
        onChangeFakta({
          ...fakta,
          peserta_bpjs_kesehatan: value as JawabanTriState,
        });
        break;
      case "peserta_bpjs_ketenagakerjaan":
        onChangeFakta({
          ...fakta,
          peserta_bpjs_ketenagakerjaan: value as JawabanTriState,
        });
        break;
      case "jenis_pernikahan":
        onChangeFakta({
          ...fakta,
          jenis_pernikahan: value as JenisPernikahan,
        });
        break;
      case "jenis_pindah":
        onChangeFakta({ ...fakta, jenis_pindah: value as JenisPindah });
        break;
      case "peristiwa":
      case "hubungan_pelapor":
        break;
    }
  }

  return (
    <section
      aria-labelledby="judul-klarifikasi"
      className="surface-card rounded-lg p-5 sm:p-6"
    >
      <div className="space-y-1">
        <h2
          id="judul-klarifikasi"
          className="text-lg font-semibold text-[#111827]"
        >
          Lengkapi {pertanyaanList.length} pertanyaan singkat
        </h2>
        <p className="text-sm text-[#4b5563]">
          Cukup pilih tombol jawaban. Jika belum yakin, pilih Tidak tahu agar
          sistem tetap menampilkan cara mengeceknya.
        </p>
      </div>

      <div className="mt-5 space-y-6">
        {pertanyaanList.map((item, indeks) => {
          const nilaiSaatIni = fakta[item.field];
          const pilihTidakTahu = nilaiSaatIni === "tidak_tahu";
          const inputTanggalId = `klarifikasi-tanggal-${item.field}`;

          return (
            <fieldset
              key={item.field}
              className="space-y-3 border-t border-[#111827]/12 pt-5 first:border-t-0 first:pt-0"
            >
              <legend className="text-base font-semibold leading-snug text-[#111827]">
                <span className="mr-1.5 font-mono-tabular text-sm text-[#1e40af]">
                  {indeks + 1}.
                </span>
                {item.pertanyaan}
              </legend>

              {item.tipe === "tanggal" ? (
                <div className="space-y-2.5">
                  <label htmlFor={inputTanggalId} className="sr-only">
                    {item.pertanyaan}
                  </label>
                  <input
                    id={inputTanggalId}
                    type="date"
                    disabled={disabled}
                    value={
                      typeof nilaiSaatIni === "string" ? nilaiSaatIni : ""
                    }
                    onChange={(event) =>
                      pilihNilai(item.field, event.target.value)
                    }
                    className="min-h-12 w-full max-w-xs rounded-md border border-[#64748b] bg-white px-3.5 py-2.5 text-base text-[#111827] disabled:bg-[#eceff4]"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        pilihNilai(item.field, getTanggalRelatifWibIso(0))
                      }
                      className="min-h-11 rounded-md border border-[#64748b] bg-[#f5f7fa] px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eff4ff] hover:text-[#1e40af]"
                    >
                      Hari ini
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        pilihNilai(item.field, getTanggalRelatifWibIso(-1))
                      }
                      className="min-h-11 rounded-md border border-[#64748b] bg-[#f5f7fa] px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eff4ff] hover:text-[#1e40af]"
                    >
                      Kemarin
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        pilihNilai(item.field, getTanggalRelatifWibIso(-7))
                      }
                      className="min-h-11 rounded-md border border-[#64748b] bg-[#f5f7fa] px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eff4ff] hover:text-[#1e40af]"
                    >
                      7 hari lalu
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {item.opsi.map((opsi) => {
                    const terpilih = nilaiSaatIni === opsi.value;
                    return (
                      <button
                        key={opsi.value}
                        type="button"
                        disabled={disabled}
                        aria-pressed={terpilih}
                        onClick={() => pilihNilai(item.field, opsi.value)}
                        className={
                          terpilih
                            ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2.5 text-left text-sm font-semibold text-[#1e40af] transition-colors"
                            : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2.5 text-left text-sm font-medium text-[#111827] transition-colors hover:bg-[#f5f7fa] active:bg-[#eceff4] disabled:opacity-60"
                        }
                      >
                        {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {pilihTidakTahu && item.petunjuk_tidak_tahu ? (
                <p
                  role="status"
                  className="rounded-md border border-[#92400e]/30 bg-[#fef3c7] px-3.5 py-2.5 text-sm leading-relaxed text-[#92400e]"
                >
                  {item.petunjuk_tidak_tahu}
                </p>
              ) : null}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
