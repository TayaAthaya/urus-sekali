"use client";

import { useState, type FormEvent } from "react";
import type { KontakInstansi } from "@/lib/db/sumber-chunk-repository";
import type { SitasiItem } from "@/lib/ai/rag";
import type { LangkahPeta } from "@/lib/schemas";
import {
  formatEstimasiHari,
  formatInfoTenggatTampilan,
  formatKanalLayanan,
  formatTanggalSingkat,
  pisahAlasanDanKondisional,
} from "@/components/features/peta-urusan/format-peta";

interface JelaskanApiResponse {
  penjelasan: string;
  sitasi: SitasiItem[];
  ditolak: boolean;
  kontakInstansi: KontakInstansi | null;
  fromCache: boolean;
}

interface ChatLangkahApiResponse {
  jawaban: string;
  sitasi: SitasiItem[];
  ditolak: boolean;
  kontakInstansi: KontakInstansi | null;
}

interface LangkahDetailCardProps {
  langkah: LangkahPeta;
  selesai: boolean;
  onToggleSelesai?: (prosedurId: string) => void;
  tanggalHariIniIso: string | null;
}

function DaftarSitasi({ sitasi }: { sitasi: SitasiItem[] }) {
  if (sitasi.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 border-t border-[#111827]/12 pt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#4b5563]">
        Sumber Sitasi Resmi
      </p>
      <ul className="mt-2 space-y-2">
        {sitasi.map((item) => (
          <li
            key={item.id}
            className="rounded border border-[#111827]/12 bg-white px-3 py-2 text-xs leading-relaxed text-[#374151]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded border border-[#1e40af]/25 bg-[#eff4ff] px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#1e40af]">
                [{item.id}]
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#1e40af] underline underline-offset-2 hover:text-[#1d4ed8]"
              >
                {item.judul}
              </a>
              <span className="font-mono-tabular text-[#4b5563]">
                (Terverifikasi {formatTanggalSingkat(item.tanggal_verifikasi)})
              </span>
            </div>
            <p className="mt-1 text-[#4b5563]">&ldquo;{item.kutipan}&rdquo;</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KotakPenolakanSopan({
  pesan,
  kontakInstansi,
}: {
  pesan: string;
  kontakInstansi: KontakInstansi | null;
}) {
  return (
    <div
      role="status"
      className="rounded-md border border-[#92400e]/35 bg-[#fef3c7] px-3.5 py-3 text-sm leading-relaxed text-[#92400e]"
    >
      <p className="font-semibold text-[#78350f]">{pesan}</p>
      <p className="mt-1 text-[#92400e]">
        Untuk memastikan informasi yang akurat, silakan konfirmasi langsung ke
        instansi resmi berikut:
      </p>
      {kontakInstansi ? (
        <div className="mt-2 space-y-1 rounded border border-[#92400e]/25 bg-white px-3 py-2.5 text-xs text-[#374151]">
          <p className="font-semibold text-[#111827]">{kontakInstansi.nama}</p>
          <p>{kontakInstansi.kontak}</p>
          <p>Alamat: {kontakInstansi.alamat}</p>
          <p>Jam layanan: {kontakInstansi.jam_layanan}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={kontakInstansi.url_resmi}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1e40af] underline underline-offset-2 hover:text-[#1d4ed8]"
            >
              Buka Situs Resmi
            </a>
            <a
              href={kontakInstansi.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1e40af] underline underline-offset-2 hover:text-[#1d4ed8]"
            >
              Lihat Lokasi di Google Maps
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function LangkahDetailCard({
  langkah,
  selesai,
  onToggleSelesai,
  tanggalHariIniIso,
}: LangkahDetailCardProps) {
  const [jelaskanTerbuka, setJelaskanTerbuka] = useState(false);
  const [jelaskanMemuat, setJelaskanMemuat] = useState(false);
  const [jelaskanError, setJelaskanError] = useState<string | null>(null);
  const [jelaskanData, setJelaskanData] = useState<JelaskanApiResponse | null>(
    null
  );

  const [tanyaTerbuka, setTanyaTerbuka] = useState(false);
  const [pertanyaan, setPertanyaan] = useState("");
  const [tanyaMemuat, setTanyaMemuat] = useState(false);
  const [tanyaError, setTanyaError] = useState<string | null>(null);
  const [tanyaData, setTanyaData] = useState<ChatLangkahApiResponse | null>(
    null
  );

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

  async function handleToggleJelaskan() {
    if (jelaskanTerbuka) {
      setJelaskanTerbuka(false);
      return;
    }

    setJelaskanTerbuka(true);
    if (jelaskanData && !jelaskanData.ditolak) {
      return;
    }

    setJelaskanMemuat(true);
    setJelaskanError(null);
    try {
      const response = await fetch("/api/jelaskan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prosedur_id: langkah.prosedur_id }),
      });

      if (!response.ok) {
        setJelaskanError(
          "Penjelasan belum dapat dimuat saat ini. Silakan coba beberapa saat lagi."
        );
        return;
      }

      const payload = (await response.json()) as JelaskanApiResponse;
      setJelaskanData(payload);
    } catch {
      setJelaskanError(
        "Koneksi terganggu saat memuat penjelasan. Silakan coba lagi."
      );
    } finally {
      setJelaskanMemuat(false);
    }
  }

  async function handleSubmitPertanyaan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = pertanyaan.trim();
    if (trimmed.length < 3) {
      setTanyaError("Tuliskan pertanyaan minimal 3 karakter.");
      return;
    }

    setTanyaMemuat(true);
    setTanyaError(null);
    try {
      const response = await fetch("/api/chat-langkah", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prosedur_id: langkah.prosedur_id,
          pertanyaan: trimmed,
        }),
      });

      if (!response.ok) {
        setTanyaError(
          "Pertanyaan belum dapat diproses. Periksa panjang teks dan coba lagi."
        );
        return;
      }

      const payload = (await response.json()) as ChatLangkahApiResponse;
      setTanyaData(payload);
    } catch {
      setTanyaError(
        "Koneksi terganggu saat mengirim pertanyaan. Silakan coba lagi."
      );
    } finally {
      setTanyaMemuat(false);
    }
  }

  const inputTanyaId = `tanya-${langkah.prosedur_id}`;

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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={jelaskanTerbuka}
            onClick={() => void handleToggleJelaskan()}
            disabled={jelaskanMemuat}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[#1e40af] bg-[#eff4ff] px-3.5 py-2 text-sm font-semibold text-[#1e40af] transition-colors hover:bg-[#dbeafe] disabled:opacity-60"
          >
            {jelaskanMemuat
              ? "Memuat penjelasan..."
              : jelaskanTerbuka
                ? "Sembunyikan Penjelasan"
                : "Jelaskan dengan Bahasa Sederhana"}
          </button>

          <button
            type="button"
            aria-expanded={tanyaTerbuka}
            onClick={() => setTanyaTerbuka((prev) => !prev)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#eceff4]"
          >
            {tanyaTerbuka ? "Tutup Tanya Langkah" : "Tanya tentang langkah ini"}
          </button>
        </div>
      </div>

      {jelaskanTerbuka ? (
        <section
          aria-label={`Penjelasan sederhana ${langkah.nama}`}
          className="mt-4 rounded-md border border-[#111827]/12 bg-[#f5f7fa] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-[#111827]">
              Penjelasan Bahasa Sederhana
            </h4>
            {jelaskanData?.fromCache ? (
              <span className="rounded bg-[#eceff4] px-2 py-0.5 text-xs font-medium text-[#4b5563]">
                Tersimpan di cache
              </span>
            ) : null}
          </div>

          {jelaskanMemuat ? (
            <p className="mt-2 text-sm text-[#4b5563]">
              Sedang menyusun ringkasan dari sumber resmi...
            </p>
          ) : jelaskanError ? (
            <p
              role="alert"
              className="mt-2 rounded border border-[#b91c1c]/30 bg-[#fef2f2] px-3 py-2 text-sm text-[#b91c1c]"
            >
              {jelaskanError}
            </p>
          ) : jelaskanData ? (
            jelaskanData.ditolak ? (
              <div className="mt-2">
                <KotakPenolakanSopan
                  pesan={jelaskanData.penjelasan}
                  kontakInstansi={jelaskanData.kontakInstansi}
                />
              </div>
            ) : (
              <div className="mt-2">
                <p className="text-sm leading-relaxed text-[#111827]">
                  {jelaskanData.penjelasan}
                </p>
                <DaftarSitasi sitasi={jelaskanData.sitasi} />
              </div>
            )
          ) : null}
        </section>
      ) : null}

      {tanyaTerbuka ? (
        <section
          aria-label={`Tanya tentang ${langkah.nama}`}
          className="mt-4 rounded-md border border-[#111827]/12 bg-[#f5f7fa] p-4"
        >
          <h4 className="text-sm font-semibold text-[#111827]">
            Tanya tentang langkah ini
          </h4>
          <p className="mt-1 text-xs text-[#4b5563]">
            Jawaban hanya diambil dari sumber resmi langkah ini. Jangan masukkan
            NIK, nomor KK, nomor HP, atau nomor rekening.
          </p>

          <form
            onSubmit={(event) => void handleSubmitPertanyaan(event)}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <label htmlFor={inputTanyaId} className="sr-only">
              Pertanyaan tentang {langkah.nama}
            </label>
            <input
              id={inputTanyaId}
              type="text"
              value={pertanyaan}
              onChange={(event) => setPertanyaan(event.target.value)}
              placeholder="Contoh: Apakah layanan ini gratis? Berapa lama prosesnya?"
              maxLength={500}
              className="min-h-11 w-full rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#6b7280] focus:border-[#1e40af] focus:outline-none"
            />
            <button
              type="submit"
              disabled={tanyaMemuat}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-[#1e40af] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {tanyaMemuat ? "Mencari sumber..." : "Tanya"}
            </button>
          </form>

          {tanyaError ? (
            <p
              role="alert"
              className="mt-3 rounded border border-[#b91c1c]/30 bg-[#fef2f2] px-3 py-2 text-sm text-[#b91c1c]"
            >
              {tanyaError}
            </p>
          ) : null}

          {tanyaData ? (
            <div className="mt-3">
              {tanyaData.ditolak ? (
                <KotakPenolakanSopan
                  pesan={tanyaData.jawaban}
                  kontakInstansi={tanyaData.kontakInstansi}
                />
              ) : (
                <div className="rounded-md border border-[#111827]/12 bg-white p-3.5">
                  <p className="text-sm leading-relaxed text-[#111827]">
                    {tanyaData.jawaban}
                  </p>
                  <DaftarSitasi sitasi={tanyaData.sitasi} />
                </div>
              )}
            </div>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}
