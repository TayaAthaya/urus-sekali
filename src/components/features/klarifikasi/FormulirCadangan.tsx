"use client";

import type { FormEvent } from "react";
import type {
  Fakta,
  JawabanTriState,
  JenisPernikahan,
  JenisPindah,
  KecamatanMalang,
  PeristiwaId,
  StatusPegawai,
} from "@/lib/schemas";
import {
  buatFaktaKosong,
  getTanggalRelatifWibIso,
  OPSI_JENIS_PERNIKAHAN,
  OPSI_JENIS_PINDAH,
  OPSI_KECAMATAN,
  OPSI_PERISTIWA,
  OPSI_STATUS_PEGAWAI,
  OPSI_TRI_STATE,
} from "@/components/features/klarifikasi/opsi-fakta";

interface FormulirCadanganProps {
  fakta: Fakta;
  onChangeFakta: (faktaBaru: Fakta) => void;
  onSubmit: () => void;
  onKembali: () => void;
  sedangMenyusun: boolean;
  dariFallbackApi: boolean;
  pesanError: string | null;
}

const LABEL_TANGGAL_PERISTIWA: Record<PeristiwaId, string> = {
  kematian: "Kapan tanggal wafatnya anggota keluarga?",
  kelahiran: "Kapan tanggal kelahiran bayi?",
  pernikahan: "Kapan tanggal pelaksanaan atau rencana pernikahan?",
  pindah_domisili: "Kapan tanggal rencana atau kejadian pindah domisili?",
};

const LABEL_BPJS_KESEHATAN: Record<PeristiwaId, string> = {
  kematian:
    "Apakah almarhum/almarhumah terdaftar sebagai peserta BPJS Kesehatan (JKN)?",
  kelahiran:
    "Apakah orang tua terdaftar sebagai peserta aktif BPJS Kesehatan (JKN)?",
  pernikahan: "Apakah Anda terdaftar sebagai peserta BPJS Kesehatan (JKN)?",
  pindah_domisili:
    "Apakah Anda atau keluarga terdaftar sebagai peserta BPJS Kesehatan (JKN) yang perlu memindahkan faskes?",
};

export function FormulirCadangan({
  fakta,
  onChangeFakta,
  onSubmit,
  onKembali,
  sedangMenyusun,
  dariFallbackApi,
  pesanError,
}: FormulirCadanganProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function gantiPeristiwa(peristiwaBaru: PeristiwaId) {
    const dasar = buatFaktaKosong(peristiwaBaru);
    onChangeFakta({
      ...dasar,
      tanggal_kejadian: fakta.tanggal_kejadian,
      kecamatan_malang: fakta.kecamatan_malang,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="surface-card space-y-6 rounded-lg p-5 sm:p-6"
      noValidate
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-[#111827]">
            Isi fakta dasar peristiwa Anda
          </h2>
          <p className="text-sm text-[#4b5563]">
            Pilih jawaban yang paling sesuai agar urutan urusan dan lokasi
            kantor di Kota Malang akurat.
          </p>
        </div>
        <button
          type="button"
          disabled={sedangMenyusun}
          onClick={onKembali}
          className="min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4] disabled:opacity-60"
        >
          Kembali ke Beranda
        </button>
      </div>

      {dariFallbackApi ? (
        <div
          role="status"
          className="rounded-md border border-[#92400e]/30 bg-[#fef3c7] px-4 py-3 text-sm leading-relaxed text-[#92400e]"
        >
          Layanan pembaca cerita otomatis sedang tidak tersedia. Anda tetap bisa
          melanjutkan tanpa hambatan lewat pilihan terstruktur di bawah ini.
        </div>
      ) : null}

      <fieldset className="space-y-2.5">
        <legend className="text-base font-semibold text-[#111827]">
          1. Peristiwa hidup yang diurus
        </legend>
        <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2">
          {OPSI_PERISTIWA.map((item) => {
            const terpilih = fakta.peristiwa === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={sedangMenyusun}
                aria-pressed={terpilih}
                onClick={() => gantiPeristiwa(item.id)}
                className={
                  terpilih
                    ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2.5 text-left text-sm font-semibold text-[#1e40af]"
                    : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2.5 text-left text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                }
              >
                {terpilih ? `[Dipilih] ${item.nama}` : item.nama}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2.5 border-t border-[#111827]/12 pt-5">
        <label
          htmlFor="cadangan-tanggal-kejadian"
          className="block text-base font-semibold text-[#111827]"
        >
          2. {LABEL_TANGGAL_PERISTIWA[fakta.peristiwa]}
        </label>
        <p className="text-sm text-[#4b5563]">
          Tanggal digunakan untuk menghitung batas waktu resmi tiap dokumen.
          Boleh dikosongkan jika belum pasti.
        </p>
        <input
          id="cadangan-tanggal-kejadian"
          type="date"
          disabled={sedangMenyusun}
          value={fakta.tanggal_kejadian ?? ""}
          onChange={(event) =>
            onChangeFakta({
              ...fakta,
              tanggal_kejadian: event.target.value || null,
            })
          }
          className="min-h-12 w-full max-w-xs rounded-md border border-[#64748b] bg-white px-3.5 py-2.5 text-base text-[#111827] disabled:bg-[#eceff4]"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={sedangMenyusun}
            onClick={() =>
              onChangeFakta({
                ...fakta,
                tanggal_kejadian: getTanggalRelatifWibIso(0),
              })
            }
            className="min-h-11 rounded-md border border-[#64748b] bg-[#f5f7fa] px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eff4ff] hover:text-[#1e40af]"
          >
            Hari ini
          </button>
          <button
            type="button"
            disabled={sedangMenyusun}
            onClick={() =>
              onChangeFakta({
                ...fakta,
                tanggal_kejadian: getTanggalRelatifWibIso(-1),
              })
            }
            className="min-h-11 rounded-md border border-[#64748b] bg-[#f5f7fa] px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eff4ff] hover:text-[#1e40af]"
          >
            Kemarin
          </button>
          <button
            type="button"
            disabled={sedangMenyusun}
            onClick={() =>
              onChangeFakta({
                ...fakta,
                tanggal_kejadian: getTanggalRelatifWibIso(-7),
              })
            }
            className="min-h-11 rounded-md border border-[#64748b] bg-[#f5f7fa] px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eff4ff] hover:text-[#1e40af]"
          >
            7 hari lalu
          </button>
        </div>
      </div>

      <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
        <legend className="text-base font-semibold text-[#111827]">
          3. Kecamatan domisili di Kota Malang
        </legend>
        <div className="flex flex-wrap gap-2">
          {OPSI_KECAMATAN.map((opsi) => {
            const terpilih = fakta.kecamatan_malang === opsi.value;
            return (
              <button
                key={opsi.value}
                type="button"
                disabled={sedangMenyusun}
                aria-pressed={terpilih}
                onClick={() =>
                  onChangeFakta({
                    ...fakta,
                    kecamatan_malang: opsi.value as KecamatanMalang,
                  })
                }
                className={
                  terpilih
                    ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-sm font-semibold text-[#1e40af]"
                    : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                }
              >
                {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {fakta.peristiwa === "kematian" ? (
        <>
          <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
            <legend className="text-base font-semibold text-[#111827]">
              4. Status kepegawaian almarhum/almarhumah
            </legend>
            <div className="flex flex-wrap gap-2">
              {OPSI_STATUS_PEGAWAI.map((opsi) => {
                const terpilih = fakta.status_pegawai === opsi.value;
                return (
                  <button
                    key={opsi.value}
                    type="button"
                    disabled={sedangMenyusun}
                    aria-pressed={terpilih}
                    onClick={() =>
                      onChangeFakta({
                        ...fakta,
                        status_pegawai: opsi.value as StatusPegawai,
                      })
                    }
                    className={
                      terpilih
                        ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-sm font-semibold text-[#1e40af]"
                        : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                    }
                  >
                    {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
            <legend className="text-base font-semibold text-[#111827]">
              5. {LABEL_BPJS_KESEHATAN.kematian}
            </legend>
            <div className="flex flex-wrap gap-2">
              {OPSI_TRI_STATE.map((opsi) => {
                const terpilih = fakta.peserta_bpjs_kesehatan === opsi.value;
                return (
                  <button
                    key={opsi.value}
                    type="button"
                    disabled={sedangMenyusun}
                    aria-pressed={terpilih}
                    onClick={() =>
                      onChangeFakta({
                        ...fakta,
                        peserta_bpjs_kesehatan: opsi.value as JawabanTriState,
                      })
                    }
                    className={
                      terpilih
                        ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-sm font-semibold text-[#1e40af]"
                        : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                    }
                  >
                    {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
            <legend className="text-base font-semibold text-[#111827]">
              6. Apakah almarhum/almarhumah terdaftar sebagai peserta BPJS
              Ketenagakerjaan?
            </legend>
            <div className="flex flex-wrap gap-2">
              {OPSI_TRI_STATE.map((opsi) => {
                const terpilih =
                  fakta.peserta_bpjs_ketenagakerjaan === opsi.value;
                return (
                  <button
                    key={opsi.value}
                    type="button"
                    disabled={sedangMenyusun}
                    aria-pressed={terpilih}
                    onClick={() =>
                      onChangeFakta({
                        ...fakta,
                        peserta_bpjs_ketenagakerjaan:
                          opsi.value as JawabanTriState,
                      })
                    }
                    className={
                      terpilih
                        ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-sm font-semibold text-[#1e40af]"
                        : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                    }
                  >
                    {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </>
      ) : null}

      {fakta.peristiwa === "kelahiran" ? (
        <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
          <legend className="text-base font-semibold text-[#111827]">
            4. {LABEL_BPJS_KESEHATAN.kelahiran}
          </legend>
          <div className="flex flex-wrap gap-2">
            {OPSI_TRI_STATE.map((opsi) => {
              const terpilih = fakta.peserta_bpjs_kesehatan === opsi.value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  disabled={sedangMenyusun}
                  aria-pressed={terpilih}
                  onClick={() =>
                    onChangeFakta({
                      ...fakta,
                      peserta_bpjs_kesehatan: opsi.value as JawabanTriState,
                    })
                  }
                  className={
                    terpilih
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                  }
                >
                  {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {fakta.peristiwa === "pernikahan" ? (
        <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
          <legend className="text-base font-semibold text-[#111827]">
            4. Pencatatan pernikahan dilakukan melalui jalur mana?
          </legend>
          <div className="flex flex-wrap gap-2">
            {OPSI_JENIS_PERNIKAHAN.map((opsi) => {
              const terpilih = fakta.jenis_pernikahan === opsi.value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  disabled={sedangMenyusun}
                  aria-pressed={terpilih}
                  onClick={() =>
                    onChangeFakta({
                      ...fakta,
                      jenis_pernikahan: opsi.value as JenisPernikahan,
                    })
                  }
                  className={
                    terpilih
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-left text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-left text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                  }
                >
                  {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {fakta.peristiwa === "pindah_domisili" ? (
        <>
          <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
            <legend className="text-base font-semibold text-[#111827]">
              4. Jenis perpindahan domisili
            </legend>
            <div className="flex flex-wrap gap-2">
              {OPSI_JENIS_PINDAH.map((opsi) => {
                const terpilih = fakta.jenis_pindah === opsi.value;
                return (
                  <button
                    key={opsi.value}
                    type="button"
                    disabled={sedangMenyusun}
                    aria-pressed={terpilih}
                    onClick={() =>
                      onChangeFakta({
                        ...fakta,
                        jenis_pindah: opsi.value as JenisPindah,
                      })
                    }
                    className={
                      terpilih
                        ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-left text-sm font-semibold text-[#1e40af]"
                        : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-left text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                    }
                  >
                    {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-2.5 border-t border-[#111827]/12 pt-5">
            <legend className="text-base font-semibold text-[#111827]">
              5. {LABEL_BPJS_KESEHATAN.pindah_domisili}
            </legend>
            <div className="flex flex-wrap gap-2">
              {OPSI_TRI_STATE.map((opsi) => {
                const terpilih = fakta.peserta_bpjs_kesehatan === opsi.value;
                return (
                  <button
                    key={opsi.value}
                    type="button"
                    disabled={sedangMenyusun}
                    aria-pressed={terpilih}
                    onClick={() =>
                      onChangeFakta({
                        ...fakta,
                        peserta_bpjs_kesehatan: opsi.value as JawabanTriState,
                      })
                    }
                    className={
                      terpilih
                        ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-sm font-semibold text-[#1e40af]"
                        : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f5f7fa]"
                    }
                  >
                    {terpilih ? `[Dipilih] ${opsi.label}` : opsi.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </>
      ) : null}

      {pesanError ? (
        <div
          role="alert"
          className="rounded-md border border-[#b91c1c]/30 bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
        >
          {pesanError}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-[#111827]/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={sedangMenyusun}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#1d4ed8] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#1e40af] active:bg-[#1e3a8a] disabled:bg-[#64748b] sm:w-auto"
        >
          {sedangMenyusun ? "Menyusun Peta Urusan..." : "Susun Peta Urusan"}
        </button>
        <p className="text-sm text-[#4b5563]">
          Tanpa akun. Hasil tersimpan di tautan khusus Anda.
        </p>
      </div>
    </form>
  );
}
