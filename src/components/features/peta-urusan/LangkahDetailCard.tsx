"use client";

import type { LangkahPeta } from "@/lib/schemas";
import {
  formatEstimasiHari,
  formatInfoTenggatTampilan,
  formatKanalLayanan,
  formatTanggalSingkat,
  pisahAlasanDanKondisional,
} from "@/components/features/peta-urusan/format-peta";

interface LangkahDetailCardProps {
  langkah: LangkahPeta;
  selesai: boolean;
  onToggleSelesai?: (prosedurId: string) => void;
  tanggalHariIniIso: string | null;
}

export function LangkahDetailCard({
  langkah,
  selesai,
  onToggleSelesai,
  tanggalHariIniIso,
}: LangkahDetailCardProps) {
  const kanalInfo = formatKanalLayanan(langkah.kanal);
  const { alasanUtama, caraCekKondisional } = pisahAlasanDanKondisional(
    langkah.alasan_urutan
  );
  const infoTenggat = formatInfoTenggatTampilan(
    langkah.tenggat_tanggal,
    tanggalHariIniIso
  );

  const kelasStatusTenggat =
    infoTenggat.status === "lewat"
      ? "bg-[#fef2f2] text-[#b91c1c] border-[#b91c1c]/30"
      : infoTenggat.status === "mendesak"
        ? "bg-[#fef3c7] text-[#92400e] border-[#92400e]/30"
        : "bg-[#f5f7fa] text-[#374151] border-[#111827]/12";

  return (
    <article
      className={`surface-card rounded-lg p-5 transition-colors ${
        selesai ? "border-[#166534]/40 bg-[#f9fefb]" : ""
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded border border-[#1e40af]/25 bg-[#eff4ff] px-2.5 py-0.5 font-mono-tabular text-xs font-semibold text-[#1e40af]">
              Tahap {langkah.tahap_urutan}
            </span>
            <span
              className={`inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-semibold ${kanalInfo.kelasBadge}`}
            >
              {kanalInfo.label}
            </span>
            {langkah.bisa_paralel ? (
              <span className="inline-flex items-center rounded border border-[#1e40af]/25 bg-[#eff4ff] px-2.5 py-0.5 text-xs font-semibold text-[#1e40af]">
                Bisa diurus bersamaan
              </span>
            ) : null}
            {langkah.bersifat_kondisional ? (
              <span className="inline-flex items-center rounded border border-[#92400e]/35 bg-[#fef3c7] px-2.5 py-0.5 text-xs font-semibold text-[#92400e]">
                Kondisional (perlu dicek)
              </span>
            ) : null}
            {selesai ? (
              <span className="inline-flex items-center rounded border border-[#166534]/35 bg-[#ecfdf3] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                Selesai
              </span>
            ) : null}
          </div>

          <h3 className="text-lg font-semibold leading-snug text-[#111827]">
            {langkah.nama}
          </h3>
          <p className="text-sm font-medium text-[#374151]">
            {langkah.instansi.nama}
          </p>
        </div>

        {onToggleSelesai ? (
          <button
            type="button"
            aria-pressed={selesai}
            onClick={() => onToggleSelesai(langkah.prosedur_id)}
            className={
              selesai
                ? "inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[#166534] bg-[#ecfdf3] px-3.5 py-2 text-sm font-semibold text-[#166534] hover:bg-[#dcfce7]"
                : "inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4]"
            }
          >
            {selesai ? "Sudah Selesai" : "Tandai Selesai"}
          </button>
        ) : null}
      </div>

      <p className="mt-3 rounded-md bg-[#f5f7fa] px-3.5 py-2.5 text-sm leading-relaxed text-[#374151]">
        <strong className="font-semibold text-[#111827]">
          Alasan urutan:
        </strong>{" "}
        {alasanUtama}
      </p>

      {langkah.bersifat_kondisional ? (
        <div className="mt-3 rounded-md border border-[#92400e]/35 bg-[#fef3c7] px-3.5 py-3 text-sm leading-relaxed text-[#92400e]">
          <p className="font-semibold">
            Langkah kondisional (dari jawaban Tidak tahu)
          </p>
          <p className="mt-1">
            {caraCekKondisional ??
              "Pastikan kepesertaan atau status berkas terkait terlebih dahulu sebelum datang ke kantor layanan."}
          </p>
        </div>
      ) : null}

      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-[#111827]/12 pt-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-[#4b5563]">Estimasi waktu</dt>
          <dd className="mt-0.5 font-semibold text-[#111827]">
            {formatEstimasiHari(langkah.estimasi_hari)}
          </dd>
        </div>

        <div>
          <dt className="text-[#4b5563]">Biaya resmi</dt>
          <dd className="mt-0.5 font-semibold text-[#111827]">
            {langkah.biaya}
          </dd>
        </div>

        <div>
          <dt className="text-[#4b5563]">Batas waktu</dt>
          <dd className="mt-0.5 space-y-1">
            <span className="block font-semibold text-[#111827]">
              {infoTenggat.tanggalTampil}
            </span>
            {infoTenggat.labelSisaHari ? (
              <span
                className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${kelasStatusTenggat}`}
              >
                {infoTenggat.labelSisaHari}
              </span>
            ) : null}
          </dd>
        </div>
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#111827]/12 pt-4 sm:grid-cols-2">
        <div>
          <h4 className="text-sm font-semibold text-[#111827]">
            Dokumen yang perlu dibawa
          </h4>
          {langkah.dokumen_dibawa.length === 0 ? (
            <p className="mt-1.5 text-sm text-[#4b5563]">
              Tidak ada dokumen prasyarat khusus.
            </p>
          ) : (
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#374151]">
              {langkah.dokumen_dibawa.map((dok) => (
                <li key={dok.id}>
                  <span className="font-medium text-[#111827]">{dok.nama}</span>
                  {!dok.wajib ? (
                    <span className="ml-1 text-xs font-medium text-[#4b5563]">
                      (jika ada)
                    </span>
                  ) : null}
                  {dok.catatan ? (
                    <span className="block text-xs text-[#4b5563]">
                      Catatan: {dok.catatan}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#111827]">
            Dokumen yang dihasilkan
          </h4>
          {langkah.dokumen_dihasilkan.length === 0 ? (
            <p className="mt-1.5 text-sm text-[#4b5563]">
              Tidak menghasilkan dokumen fisik baru.
            </p>
          ) : (
            <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#374151]">
              {langkah.dokumen_dihasilkan.map((dok) => (
                <li key={dok.id} className="font-medium text-[#111827]">
                  {dok.nama}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-1.5 border-t border-[#111827]/12 pt-4 text-sm text-[#374151]">
        <h4 className="font-semibold text-[#111827]">
          Lokasi & jam layanan di Kota Malang
        </h4>
        <p>{langkah.instansi.alamat}</p>
        <p className="text-[#4b5563]">
          Jam layanan: {langkah.instansi.jam_layanan}
        </p>
        <div className="pt-1">
          <a
            href={langkah.instansi.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-semibold text-[#1e40af] transition-colors hover:bg-[#eff4ff]"
          >
            Buka di Google Maps
          </a>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-[#111827]/12 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-[#4b5563]">
          <span>Sumber resmi: </span>
          <a
            href={langkah.sumber.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#1e40af] underline underline-offset-2 hover:text-[#1d4ed8]"
          >
            {langkah.sumber.judul}
          </a>
          <span className="ml-2 inline-block rounded bg-[#eceff4] px-2 py-0.5 font-mono-tabular text-xs font-medium text-[#374151]">
            Terverifikasi {formatTanggalSingkat(langkah.sumber.tanggal_verifikasi)}
          </span>
        </div>

        {/* TODO: Sambungkan ke endpoint /api/jelaskan (RAG) pada Tahap 5 */}
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Fitur penjelasan detail per langkah akan hadir di tahap berikutnya."
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[#111827]/15 bg-[#eceff4] px-3.5 py-2 text-sm font-medium text-[#4b5563]"
        >
          Jelaskan (Segera)
        </button>
      </div>
    </article>
  );
}
