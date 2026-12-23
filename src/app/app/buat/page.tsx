'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Baby,
  Check,
  FileText,
  HeartHandshake,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  KECAMATAN_MALANG,
  PERISTIWA_LIST,
  PERTANYAAN_PER_PERISTIWA,
} from '@/data/kota-malang-kb';
import { deteksiPertanyaanKlarifikasi } from '@/lib/rule-engine/evaluator';
import { ekstrakFaktaDariNarasi } from '@/lib/rule-engine/narrative-parser';
import {
  FaktaPengguna,
  PeristiwaId,
  PertanyaanKlarifikasi,
} from '@/lib/rule-engine/types';
import { deteksiPII, samarkanPII } from '@/lib/security/pii-masker';
import { buatDanSimpanRencanaBaru } from '@/lib/storage/rencana-store';
import { dapatkanTanggalLokalIso } from '@/lib/utils/format';

const IKON_PERISTIWA = {
  kematian: FileText,
  pernikahan: HeartHandshake,
  kelahiran: Baby,
  pindah: MapPin,
} as const;

function BuatPetaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tahap, setTahap] = useState<1 | 2>(1);
  const [peristiwaId, setPeristiwaId] = useState<PeristiwaId>('kematian');
  const [narasi, setNarasi] = useState('');
  const [kecamatan, setKecamatan] = useState<string>('Lowokwaru');
  const [tanggalKejadian, setTanggalKejadian] = useState<string>('');
  const [fakta, setFakta] = useState<FaktaPengguna>({});
  const [daftarPertanyaan, setDaftarPertanyaan] = useState<
    PertanyaanKlarifikasi[]
  >([]);
  const [sedangMenganalisis, setSedangMenganalisis] = useState(false);
  const [catatanPii, setCatatanPii] = useState<string | null>(null);
  const [catatanFallback, setCatatanFallback] = useState<string | null>(null);

  useEffect(() => {
    setTanggalKejadian((prev) => prev || dapatkanTanggalLokalIso());
  }, []);

  useEffect(() => {
    const paramPeristiwa = searchParams.get('peristiwa') as PeristiwaId | null;
    const paramCerita = searchParams.get('cerita');
    if (
      paramPeristiwa &&
      ['kematian', 'kelahiran', 'pernikahan', 'pindah'].includes(paramPeristiwa)
    ) {
      setPeristiwaId(paramPeristiwa);
    }
    if (paramCerita) {
      setNarasi(paramCerita);
      const ekstrak = ekstrakFaktaDariNarasi(paramCerita);
      setPeristiwaId(ekstrak.inputRencana.peristiwa_id);
      if (ekstrak.inputRencana.kecamatan_malang) {
        setKecamatan(ekstrak.inputRencana.kecamatan_malang);
      }
      if (ekstrak.inputRencana.tanggal_kejadian) {
        setTanggalKejadian(ekstrak.inputRencana.tanggal_kejadian);
      }
      setFakta(ekstrak.inputRencana.fakta);
    }
  }, [searchParams]);

  const piiTerdeteksi = deteksiPII(narasi);

  const handleAnalisisTahap1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setSedangMenganalisis(true);
    setCatatanPii(null);
    setCatatanFallback(null);

    const teksDiproses =
      narasi.trim() ||
      PERISTIWA_LIST.find((p) => p.id === peristiwaId)?.contohCerita ||
      '';

    const jalankanFallbackLokal = () => {
      const cekPii = deteksiPII(teksDiproses);
      const teksAman = samarkanPII(teksDiproses);
      const ekstrak = ekstrakFaktaDariNarasi(teksAman);
      const detectedPeristiwa: PeristiwaId = narasi.trim()
        ? ekstrak.inputRencana.peristiwa_id
        : peristiwaId;

      setPeristiwaId(detectedPeristiwa);
      if (ekstrak.inputRencana.kecamatan_malang) {
        setKecamatan(ekstrak.inputRencana.kecamatan_malang);
      }
      if (ekstrak.inputRencana.tanggal_kejadian) {
        setTanggalKejadian(ekstrak.inputRencana.tanggal_kejadian);
      }
      setFakta({ ...ekstrak.inputRencana.fakta });

      if (cekPii.mengandungPII) {
        setCatatanPii(
          `Sistem otomatis menyamarkan ${cekPii.jenisTerdeteksi.join(
            ', '
          )} sebelum analisis.`
        );
      }

      setCatatanFallback(
        'Koneksi analisis sedang sibuk, jadi cerita Anda diproses dengan pemetaan cepat lokal. Silakan periksa kembali jawaban di bawah.'
      );

      const pertanyaanSemua = PERTANYAAN_PER_PERISTIWA[detectedPeristiwa] ?? [];
      setDaftarPertanyaan(pertanyaanSemua.slice(0, 5));
      setTahap(2);
    };

    try {
      const res = await fetch('/api/analyze-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ narasi: teksDiproses }),
      });

      if (res.ok) {
        const data = await res.json();
        const detectedPeristiwa: PeristiwaId = narasi.trim()
          ? data.inputRencana.peristiwa_id
          : peristiwaId;

        setPeristiwaId(detectedPeristiwa);
        if (data.inputRencana.kecamatan_malang) {
          setKecamatan(data.inputRencana.kecamatan_malang);
        }
        if (data.inputRencana.tanggal_kejadian) {
          setTanggalKejadian(data.inputRencana.tanggal_kejadian);
        }

        const faktaGabungan: FaktaPengguna = {
          ...data.inputRencana.fakta,
        };
        setFakta(faktaGabungan);

        if (data.piiDisamarkan?.mengandungPII) {
          setCatatanPii(
            `Sistem otomatis menyamarkan ${data.piiDisamarkan.jenisTerdeteksi.join(
              ', '
            )} sebelum analisis.`
          );
        }

        const pertanyaanSemua = PERTANYAAN_PER_PERISTIWA[detectedPeristiwa] ?? [];
        const belumTerjawab = deteksiPertanyaanKlarifikasi(
          pertanyaanSemua,
          faktaGabungan,
          5
        );
        // Tetap tampilkan seluruh pertanyaan peristiwa agar warga dapat memverifikasi atau mengganti jawaban
        setDaftarPertanyaan(
          belumTerjawab.length > 0 ? pertanyaanSemua.slice(0, 5) : pertanyaanSemua.slice(0, 5)
        );
        setTahap(2);
      } else {
        jalankanFallbackLokal();
      }
    } catch {
      jalankanFallbackLokal();
    } finally {
      setSedangMenganalisis(false);
    }
  };

  const handlePilihJawaban = (field: string, value: string) => {
    setFakta((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSusunPeta = () => {
    const info = PERISTIWA_LIST.find((p) => p.id === peristiwaId);
    const narasiAman = samarkanPII(
      narasi.trim() || info?.contohCerita || info?.nama || 'Situasi warga'
    );

    const faktaBersih: Record<string, string | number | boolean | null> = {};
    for (const [k, v] of Object.entries(fakta)) {
      if (v !== undefined) faktaBersih[k] = v;
    }

    const rencana = buatDanSimpanRencanaBaru({
      judul: `${info?.nama ?? 'Peta Urusan'} (${kecamatan})`,
      narasiTersamarkan: narasiAman,
      inputRencana: {
        peristiwa_id: peristiwaId,
        tanggal_kejadian: tanggalKejadian || undefined,
        kecamatan_malang: kecamatan,
        fakta: faktaBersih,
      },
    });

    router.push(`/app/peta/${rencana.id}`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-enter">
      {/* Stepper */}
      <div className="surface-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {[
            { num: 1, label: 'Ceritakan Situasi Anda' },
            { num: 2, label: 'Klarifikasi Singkat' },
            { num: 3, label: 'Peta Urusan Siap' },
          ].map((step) => {
            const aktif = tahap === step.num;
            const selesai = tahap > step.num;
            return (
              <div key={step.num} className="flex items-center gap-2.5">
                <span
                  className={`font-mono-tabular flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-medium ${
                    selesai
                      ? 'bg-[#16a34a] text-white'
                      : aktif
                        ? 'bg-[#1d4ed8] text-white'
                        : 'bg-[#eceff4] text-[#6b7487]'
                  }`}
                >
                  {selesai ? <Check size={14} strokeWidth={2} /> : step.num}
                </span>
                <span
                  className={`text-[13px] font-medium ${
                    aktif || selesai ? 'text-[#111827]' : 'text-[#6b7487]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tahap 1: Pilih Peristiwa & Cerita */}
      {tahap === 1 && (
        <form
          onSubmit={handleAnalisisTahap1}
          className="surface-card space-y-6 rounded-2xl p-5 sm:p-6"
        >
          <div className="flex flex-col gap-3.5 rounded-xl border border-slate-200/80 bg-[#eff4ff]/65 p-4 sm:flex-row sm:items-center sm:gap-4">
            <Image
              src="/images/robot-sapa.jpg"
              alt="Maskot Asisten UrusSekali menyapa warga"
              width={176}
              height={176}
              priority
              className="h-[72px] w-[72px] shrink-0 rounded-xl border border-slate-200/70 bg-white object-cover sm:h-[88px] sm:w-[88px]"
            />
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1d4ed8] ring-1 ring-[#1d4ed8]/15">
                Asisten Pemetaan Urusan
              </span>
              <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em] text-[#111827]">
                Ceritakan Situasi Anda
              </h1>
              <p className="mt-1 text-[14px] leading-relaxed text-[#4b5565]">
                Tuliskan peristiwa yang sedang Anda alami dengan bahasa
                sehari-hari, tanpa perlu mencantumkan NIK atau nomor KK. Saya
                bantu petakan urutan pengurusannya di Kota Malang.
              </p>
            </div>
          </div>

          {/* 4 Peristiwa */}
          <div>
            <label className="text-[13px] font-medium text-[#111827]">
              Pilih Peristiwa Hidup
            </label>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {PERISTIWA_LIST.map((item) => {
                const Icon = IKON_PERISTIWA[item.id];
                const terpilih = peristiwaId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPeristiwaId(item.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                      terpilih
                        ? 'border-[#1d4ed8] bg-[#eff4ff]/70'
                        : 'border-[rgba(17,24,39,0.08)] bg-white hover:bg-[#f5f7fa]'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        terpilih
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-[#eceff4] text-[#4b5565]'
                      }`}
                    >
                      <Icon size={17} strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-[14px] font-medium text-[#111827]">
                        {item.nama}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#4b5565]">
                        {item.labelSingkat}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Narasi Cerita */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="narasi-cerita"
                className="text-[13px] font-medium text-[#111827]"
              >
                Cerita Singkat Situasi Anda
              </label>
              <button
                type="button"
                onClick={() =>
                  setNarasi(
                    PERISTIWA_LIST.find((p) => p.id === peristiwaId)
                      ?.contohCerita ?? ''
                  )
                }
                className="text-[12px] font-medium text-[#1d4ed8] hover:underline"
              >
                Gunakan contoh cerita
              </button>
            </div>
            <textarea
              id="narasi-cerita"
              rows={4}
              maxLength={500}
              value={narasi}
              onChange={(e) => setNarasi(e.target.value)}
              placeholder={
                PERISTIWA_LIST.find((p) => p.id === peristiwaId)
                  ?.contohCerita ??
                'Contoh: Ayah saya pensiunan PNS meninggal minggu lalu di Lowokwaru'
              }
              className="mt-2 w-full rounded-xl border border-[rgba(17,24,39,0.12)] bg-[#f5f7fa] p-3.5 text-[14px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#6b7487]">
              <span>
                Boleh dikosongkan jika hanya ingin memakai opsi peristiwa &
                klarifikasi.
              </span>
              <span className="font-mono-tabular">{narasi.length}/500</span>
            </div>

            {piiTerdeteksi.mengandungPII && (
              <div className="mt-2 flex items-start gap-2 rounded-lg border border-[#fcd34d] bg-[#fffbeb] p-3 text-[12px] text-[#92400e]">
                <AlertCircle
                  size={15}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0"
                />
                <span>
                  Terdeteksi {piiTerdeteksi.jenisTerdeteksi.join(', ')}. Angka
                  sensitif akan disamarkan otomatis sebelum dianalisis.
                </span>
              </div>
            )}
          </div>

          {/* Kecamatan & Tanggal Kejadian */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="kecamatan-malang"
                className="text-[13px] font-medium text-[#111827]"
              >
                Kecamatan di Kota Malang
              </label>
              <select
                id="kecamatan-malang"
                value={kecamatan}
                onChange={(e) => setKecamatan(e.target.value)}
                className="mt-2 h-10 w-full rounded-xl border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[14px] text-[#111827] focus:border-[#1d4ed8] focus:outline-none"
              >
                {KECAMATAN_MALANG.map((kec) => (
                  <option key={kec} value={kec}>
                    Kecamatan {kec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tanggal-kejadian"
                className="text-[13px] font-medium text-[#111827]"
              >
                Perkiraan Tanggal Kejadian / Rencana
              </label>
              <input
                id="tanggal-kejadian"
                type="date"
                value={tanggalKejadian}
                onChange={(e) => setTanggalKejadian(e.target.value)}
                className="font-mono-tabular mt-2 h-10 w-full rounded-xl border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[14px] text-[#111827] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[rgba(17,24,39,0.08)] pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-[12px] text-[#4b5565]">
              <ShieldCheck
                size={16}
                strokeWidth={1.5}
                className="text-[#16a34a]"
              />
              <span>Dilindungi perlindungan data pribadi otomatis</span>
            </div>

            <button
              type="submit"
              disabled={sedangMenganalisis}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af] disabled:opacity-50"
            >
              <span>{sedangMenganalisis ? 'Menganalisis...' : 'Lanjutkan'}</span>
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </form>
      )}

      {/* Tahap 2: Pertanyaan Klarifikasi Maks 5 Langkah */}
      {tahap === 2 && (
        <div className="surface-card space-y-6 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-[#eff4ff]/65 p-4 sm:flex-row sm:items-start">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
              <Image
                src="/images/robot-berkas.jpg"
                alt="Maskot Asisten UrusSekali memegang daftar ceklis berkas"
                width={160}
                height={160}
                className="h-[72px] w-[72px] shrink-0 rounded-xl border border-slate-200/70 bg-white object-cover sm:h-[80px] sm:w-[80px]"
              />
              <div className="min-w-0">
                <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111827]">
                  Klarifikasi Singkat
                </h1>
                <p className="mt-1 text-[14px] leading-relaxed text-[#4b5565]">
                  Jawab hingga {daftarPertanyaan.length} kondisi singkat agar
                  sistem menyaring prosedur yang benar-benar Anda perlukan. Jika
                  belum yakin, pilih “Tidak tahu”.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTahap(1)}
              className="inline-flex h-8 shrink-0 self-start items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[13px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              Ubah Cerita
            </button>
          </div>

          {catatanPii && (
            <div className="flex items-center gap-2 rounded-xl border border-[#86efac] bg-[#f0fdf4] p-3 text-[13px] text-[#166534]">
              <ShieldCheck size={16} strokeWidth={1.5} />
              <span>{catatanPii}</span>
            </div>
          )}

          {catatanFallback && (
            <div className="flex items-center gap-2 rounded-xl border border-[#fcd34d] bg-[#fffbeb] p-3 text-[13px] text-[#92400e]">
              <AlertCircle size={16} strokeWidth={1.5} className="shrink-0" />
              <span>{catatanFallback}</span>
            </div>
          )}

          <div className="space-y-5">
            {daftarPertanyaan.map((q, idx) => {
              const nilaiSaatIni =
                fakta[q.field] !== undefined ? String(fakta[q.field]) : '';
              return (
                <div
                  key={q.field}
                  className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-4"
                >
                  <p className="text-[14px] font-medium text-[#111827]">
                    <span className="font-mono-tabular mr-2 text-[#1d4ed8]">
                      {idx + 1}.
                    </span>
                    {q.pertanyaan}
                  </p>
                  {q.petunjuk && (
                    <p className="mt-1 text-[12px] text-[#4b5565]">
                      {q.petunjuk}
                    </p>
                  )}

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q.opsi.map((opt) => {
                      const terpilih = nilaiSaatIni === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handlePilihJawaban(q.field, opt.value)}
                          className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors duration-150 ${
                            terpilih
                              ? 'border-[#1d4ed8] bg-white text-[#1d4ed8]'
                              : 'border-[rgba(17,24,39,0.08)] bg-white/80 text-[#111827] hover:bg-white'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {terpilih && (
                            <Check
                              size={15}
                              strokeWidth={2}
                              className="shrink-0 text-[#1d4ed8]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[rgba(17,24,39,0.08)] pt-5 sm:flex-row sm:items-center">
            <p className="text-[13px] text-[#4b5565]">
              Sistem menyusun urutan langkah secara pasti berdasarkan jawaban
              Anda.
            </p>
            <button
              type="button"
              onClick={handleSusunPeta}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af]"
            >
              <span>Lihat Peta Urusan</span>
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BuatPetaPage() {
  return (
    <AppShell pageTitle="Buat Peta Urusan">
      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-6 text-[14px] text-[#4b5565]">
            Memuat formulir Peta Urusan...
          </div>
        }
      >
        <BuatPetaContent />
      </Suspense>
    </AppShell>
  );
}
