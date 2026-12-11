"use client";

import { useState } from "react";
import type {
  Fakta,
  FaktaField,
  JawabanTriState,
  JenisPernikahan,
  JenisPindah,
  KecamatanMalang,
  PeristiwaId,
  StatusPegawai,
} from "@/lib/schemas";
import {
  formatTanggalIsoPendek,
  getTanggalRelatifWibIso,
  LABEL_JENIS_PERNIKAHAN,
  LABEL_JENIS_PINDAH,
  LABEL_PERISTIWA,
  LABEL_STATUS_PEGAWAI,
  LABEL_TRI_STATE,
  OPSI_JENIS_PERNIKAHAN,
  OPSI_JENIS_PINDAH,
  OPSI_KECAMATAN,
  OPSI_PERISTIWA,
  OPSI_STATUS_PEGAWAI,
  OPSI_TRI_STATE,
} from "@/components/features/klarifikasi/opsi-fakta";

interface KonfirmasiFaktaChipsProps {
  fakta: Fakta;
  onChangeFakta: (faktaBaru: Fakta) => void;
  disabled?: boolean;
}

interface ChipItem {
  field: FaktaField;
  label: string;
  nilaiTampil: string;
}

function susunDaftarChip(fakta: Fakta): ChipItem[] {
  const daftar: ChipItem[] = [
    {
      field: "peristiwa",
      label: "Peristiwa",
      nilaiTampil: LABEL_PERISTIWA[fakta.peristiwa],
    },
  ];

  if (fakta.tanggal_kejadian !== null) {
    daftar.push({
      field: "tanggal_kejadian",
      label: "Tanggal kejadian",
      nilaiTampil: formatTanggalIsoPendek(fakta.tanggal_kejadian),
    });
  }

  if (fakta.kecamatan_malang !== null) {
    daftar.push({
      field: "kecamatan_malang",
      label: "Kecamatan (Kota Malang)",
      nilaiTampil: `Kecamatan ${fakta.kecamatan_malang}`,
    });
  }

  if (fakta.status_pegawai !== null) {
    daftar.push({
      field: "status_pegawai",
      label: "Status kepegawaian",
      nilaiTampil: LABEL_STATUS_PEGAWAI[fakta.status_pegawai],
    });
  }

  if (fakta.peserta_bpjs_kesehatan !== null) {
    daftar.push({
      field: "peserta_bpjs_kesehatan",
      label: "Peserta BPJS Kesehatan",
      nilaiTampil: LABEL_TRI_STATE[fakta.peserta_bpjs_kesehatan],
    });
  }

  if (fakta.peserta_bpjs_ketenagakerjaan !== null) {
    daftar.push({
      field: "peserta_bpjs_ketenagakerjaan",
      label: "Peserta BPJS Ketenagakerjaan",
      nilaiTampil: LABEL_TRI_STATE[fakta.peserta_bpjs_ketenagakerjaan],
    });
  }

  if (fakta.jenis_pernikahan !== null) {
    daftar.push({
      field: "jenis_pernikahan",
      label: "Jalur pencatatan pernikahan",
      nilaiTampil: LABEL_JENIS_PERNIKAHAN[fakta.jenis_pernikahan],
    });
  }

  if (fakta.jenis_pindah !== null) {
    daftar.push({
      field: "jenis_pindah",
      label: "Jenis pindah domisili",
      nilaiTampil: LABEL_JENIS_PINDAH[fakta.jenis_pindah],
    });
  }

  return daftar;
}

export function KonfirmasiFaktaChips({
  fakta,
  onChangeFakta,
  disabled = false,
}: KonfirmasiFaktaChipsProps) {
  const [fieldSedangDiedit, setFieldSedangDiedit] =
    useState<FaktaField | null>(null);

  const daftarChip = susunDaftarChip(fakta);

  function perbaruiPeristiwa(peristiwaBaru: PeristiwaId) {
    onChangeFakta({
      ...fakta,
      peristiwa: peristiwaBaru,
      status_pegawai: peristiwaBaru === "kematian" ? fakta.status_pegawai : null,
      peserta_bpjs_ketenagakerjaan:
        peristiwaBaru === "kematian"
          ? fakta.peserta_bpjs_ketenagakerjaan
          : null,
      jenis_pernikahan:
        peristiwaBaru === "pernikahan" ? fakta.jenis_pernikahan : null,
      jenis_pindah:
        peristiwaBaru === "pindah_domisili" ? fakta.jenis_pindah : null,
    });
    setFieldSedangDiedit(null);
  }

  function renderEditorField(field: FaktaField) {
    switch (field) {
      case "peristiwa":
        return (
          <div className="flex flex-wrap gap-2">
            {OPSI_PERISTIWA.map((item) => {
              const aktif = fakta.peristiwa === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => perbaruiPeristiwa(item.id)}
                  className={
                    aktif
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-3.5 py-2 text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
                  }
                >
                  {aktif ? `Dipilih: ${item.nama}` : item.nama}
                </button>
              );
            })}
          </div>
        );

      case "tanggal_kejadian":
        return (
          <div className="space-y-2.5">
            <label
              htmlFor="edit-tanggal-kejadian"
              className="block text-sm font-medium text-[#374151]"
            >
              Pilih tanggal kejadian
            </label>
            <input
              id="edit-tanggal-kejadian"
              type="date"
              value={fakta.tanggal_kejadian ?? ""}
              onChange={(event) =>
                onChangeFakta({
                  ...fakta,
                  tanggal_kejadian: event.target.value || null,
                })
              }
              className="min-h-11 w-full max-w-xs rounded-md border border-[#64748b] bg-white px-3 py-2 text-base text-[#111827]"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onChangeFakta({
                    ...fakta,
                    tanggal_kejadian: getTanggalRelatifWibIso(0),
                  });
                  setFieldSedangDiedit(null);
                }}
                className="min-h-11 rounded-md border border-[#64748b] bg-white px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
              >
                Hari ini
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeFakta({
                    ...fakta,
                    tanggal_kejadian: getTanggalRelatifWibIso(-1),
                  });
                  setFieldSedangDiedit(null);
                }}
                className="min-h-11 rounded-md border border-[#64748b] bg-white px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
              >
                Kemarin
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeFakta({
                    ...fakta,
                    tanggal_kejadian: getTanggalRelatifWibIso(-7),
                  });
                  setFieldSedangDiedit(null);
                }}
                className="min-h-11 rounded-md border border-[#64748b] bg-white px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
              >
                7 hari lalu
              </button>
            </div>
          </div>
        );

      case "kecamatan_malang":
        return (
          <div className="flex flex-wrap gap-2">
            {OPSI_KECAMATAN.map((opsi) => {
              const aktif = fakta.kecamatan_malang === opsi.value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => {
                    onChangeFakta({
                      ...fakta,
                      kecamatan_malang: opsi.value as KecamatanMalang,
                    });
                    setFieldSedangDiedit(null);
                  }}
                  className={
                    aktif
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-3.5 py-2 text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
                  }
                >
                  {opsi.label}
                </button>
              );
            })}
          </div>
        );

      case "status_pegawai":
        return (
          <div className="flex flex-wrap gap-2">
            {OPSI_STATUS_PEGAWAI.map((opsi) => {
              const aktif = fakta.status_pegawai === opsi.value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => {
                    onChangeFakta({
                      ...fakta,
                      status_pegawai: opsi.value as StatusPegawai,
                    });
                    setFieldSedangDiedit(null);
                  }}
                  className={
                    aktif
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-3.5 py-2 text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
                  }
                >
                  {opsi.label}
                </button>
              );
            })}
          </div>
        );

      case "peserta_bpjs_kesehatan":
      case "peserta_bpjs_ketenagakerjaan":
        return (
          <div className="flex flex-wrap gap-2">
            {OPSI_TRI_STATE.map((opsi) => {
              const aktif = fakta[field] === opsi.value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => {
                    onChangeFakta({
                      ...fakta,
                      [field]: opsi.value as JawabanTriState,
                    });
                    setFieldSedangDiedit(null);
                  }}
                  className={
                    aktif
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-4 py-2 text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
                  }
                >
                  {opsi.label}
                </button>
              );
            })}
          </div>
        );

      case "jenis_pernikahan":
        return (
          <div className="flex flex-wrap gap-2">
            {OPSI_JENIS_PERNIKAHAN.map((opsi) => {
              const aktif = fakta.jenis_pernikahan === opsi.value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => {
                    onChangeFakta({
                      ...fakta,
                      jenis_pernikahan: opsi.value as JenisPernikahan,
                    });
                    setFieldSedangDiedit(null);
                  }}
                  className={
                    aktif
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-3.5 py-2 text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
                  }
                >
                  {opsi.label}
                </button>
              );
            })}
          </div>
        );

      case "jenis_pindah":
        return (
          <div className="flex flex-wrap gap-2">
            {OPSI_JENIS_PINDAH.map((opsi) => {
              const aktif = fakta.jenis_pindah === opsi.value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => {
                    onChangeFakta({
                      ...fakta,
                      jenis_pindah: opsi.value as JenisPindah,
                    });
                    setFieldSedangDiedit(null);
                  }}
                  className={
                    aktif
                      ? "min-h-11 rounded-md border-2 border-[#1d4ed8] bg-[#eff4ff] px-3.5 py-2 text-sm font-semibold text-[#1e40af]"
                      : "min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
                  }
                >
                  {opsi.label}
                </button>
              );
            })}
          </div>
        );

      case "hubungan_pelapor":
        return null;
    }
  }

  return (
    <section
      aria-labelledby="judul-fakta-dipahami"
      className="surface-card rounded-lg p-5 sm:p-6"
    >
      <div className="space-y-1">
        <h2
          id="judul-fakta-dipahami"
          className="text-lg font-semibold text-[#111827]"
        >
          Fakta yang kami pahami dari cerita Anda
        </h2>
        <p className="text-sm text-[#4b5563]">
          Periksa ringkasan di bawah. Tekan tombol Ubah jika ada bagian yang
          perlu diperbaiki.
        </p>
      </div>

      <ul className="mt-4 divide-y divide-[#111827]/12 rounded-md border border-[#111827]/12 bg-[#f5f7fa]">
        {daftarChip.map((chip) => {
          const sedangDiedit = fieldSedangDiedit === chip.field;
          return (
            <li key={chip.field} className="p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm text-[#4b5563]">{chip.label}</p>
                  <p className="text-base font-semibold text-[#111827]">
                    {chip.nilaiTampil}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  aria-expanded={sedangDiedit}
                  onClick={() =>
                    setFieldSedangDiedit(sedangDiedit ? null : chip.field)
                  }
                  className="min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#eff4ff] hover:text-[#1e40af] disabled:opacity-60"
                >
                  {sedangDiedit ? "Selesai" : "Ubah"}
                </button>
              </div>

              {sedangDiedit ? (
                <div className="mt-3 border-t border-[#111827]/12 pt-3">
                  {renderEditorField(chip.field)}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
