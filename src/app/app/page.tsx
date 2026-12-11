'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FileText,
  History,
  MapPin,
  Send,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { MalangSkylineVisual } from '@/components/brand/MalangSkylineVisual';
import { PERISTIWA_LIST } from '@/data/kota-malang-kb';
import {
  RencanaTersimpan,
  muatPreferensi,
  muatSemuaRencana,
} from '@/lib/storage/rencana-store';

export default function AppDashboardPage() {
  const router = useRouter();
  const [cerita, setCerita] = useState('');
  const [namaSapaan, setNamaSapaan] = useState('Warga Malang');
  const [daftarRencana, setDaftarRencana] = useState<RencanaTersimpan[]>([]);

  useEffect(() => {
    setNamaSapaan(muatPreferensi().namaSapaan);
    setDaftarRencana(muatSemuaRencana());
  }, []);

  const handleSubmitCerita = (e: React.FormEvent) => {
    e.preventDefault();
    const q = cerita.trim();
    if (!q) {
      router.push('/app/buat');
      return;
    }
    router.push(`/app/buat?cerita=${encodeURIComponent(q)}`);
  };

  const rencanaAktif = daftarRencana[0];

  return (
    <AppShell pageTitle="Beranda Ruang Kerja">
      <div className="space-y-6 animate-enter">
        {/* Input Cerita Utama */}
        <section className="surface-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#111827] sm:text-[26px]">
                Apa yang ingin Anda urus hari ini, {namaSapaan}
              </h1>
              <p className="mt-1 text-[14px] text-[#4b5565]">
                Ceritakan situasi Anda dalam bahasa sehari-hari tanpa
                menuliskan NIK atau nomor KK.
              </p>
            </div>
            <span className="font-mono-tabular shrink-0 self-start rounded-md bg-[#f5f7fa] px-2.5 py-1 text-[12px] text-[#6b7487]">
              Kota Malang MVP
            </span>
          </div>

          <form onSubmit={handleSubmitCerita} className="mt-4">
            <div className="relative rounded-xl border border-[rgba(17,24,39,0.12)] bg-[#f5f7fa] p-3 focus-within:border-[#1d4ed8] focus-within:bg-white">
              <textarea
                rows={3}
                maxLength={500}
                value={cerita}
                onChange={(e) => setCerita(e.target.value)}
                placeholder='Contoh: "Ayah saya pensiunan PNS meninggal minggu lalu di Lowokwaru"'
                className="w-full resize-none bg-transparent text-[14px] text-[#111827] placeholder:text-[#6b7487] focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono-tabular text-[12px] text-[#6b7487]">
                  {cerita.length}/500 karakter
                </span>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#1d4ed8] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af]"
                >
                  <span>Susun Peta Urusan</span>
                  <Send size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </form>

          {/* Contoh Situasi Populer */}
          <div className="mt-4">
            <p className="text-[12px] font-medium text-[#6b7487]">
              Contoh situasi populer
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PERISTIWA_LIST.map((p) => (
                <Link
                  key={p.id}
                  href={`/app/buat?peristiwa=${p.id}`}
                  className="rounded-lg border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] px-3 py-1.5 text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:border-[#1d4ed8] hover:bg-[#eff4ff] hover:text-[#1d4ed8]"
                >
                  {p.labelSingkat}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Banner Kota Malang & Rencana Aktif */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card flex flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="max-w-md">
                <span className="inline-block rounded bg-[#eff4ff] px-2.5 py-0.5 text-[12px] font-medium text-[#1d4ed8]">
                  Fokus Layanan Daerah
                </span>
                <h2 className="mt-2 text-[19px] font-medium text-[#111827]">
                  Tersedia untuk Seluruh Warga Kota Malang
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#4b5565]">
                  Mencakup Dispendukcapil (MPP Merdeka & portal SIAPEL), 5
                  kantor kecamatan, KUA, BPJS Kesehatan, BPJS Ketenagakerjaan,
                  serta PT Taspen Cabang Malang.
                </p>
                <Link
                  href="/app/lokasi"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3.5 text-[13px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
                >
                  Lihat Direktori Lokasi
                  <ArrowRight size={14} strokeWidth={1.5} />
                </Link>
              </div>
              <MalangSkylineVisual className="h-28 w-full shrink-0 sm:w-56" />
            </div>
          </section>

          {/* Kartu Rencana Terakhir */}
          <section className="surface-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
            {rencanaAktif ? (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#6b7487]">
                      Peta Urusan Terakhir
                    </span>
                    <span className="font-mono-tabular rounded bg-[#eff4ff] px-2 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                      {rencanaAktif.langkahSelesaiIds.length}/
                      {rencanaAktif.hasilPeta.total_langkah} selesai
                    </span>
                  </div>
                  <h2 className="mt-2 text-[17px] font-medium text-[#111827]">
                    {rencanaAktif.judul}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-[13px] text-[#4b5565]">
                    {rencanaAktif.narasiTersamarkan}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#eceff4]">
                    <div
                      className="h-full rounded-full bg-[#1d4ed8]"
                      style={{
                        width: `${Math.round(
                          (rencanaAktif.langkahSelesaiIds.length /
                            Math.max(1, rencanaAktif.hasilPeta.total_langkah)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <Link
                      href={`/app/peta/${rencanaAktif.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 text-[13px] font-medium text-white hover:bg-[#1e40af]"
                    >
                      Lanjutkan Progres
                      <ArrowRight size={14} strokeWidth={1.5} />
                    </Link>
                    <Link
                      href="/app/riwayat"
                      className="text-[13px] font-medium text-[#4b5565] hover:text-[#111827]"
                    >
                      Semua Riwayat
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col justify-between">
                <div>
                  <h2 className="text-[17px] font-medium text-[#111827]">
                    Belum Ada Peta Urusan Aktif
                  </h2>
                  <p className="mt-1 text-[13px] text-[#4b5565]">
                    Mulai dengan menceritakan peristiwa hidup Anda di formulir
                    atas atau pilih peristiwa pada halaman buat rencana.
                  </p>
                </div>
                <Link
                  href="/app/buat"
                  className="mt-4 inline-flex h-9 w-fit items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 text-[13px] font-medium text-white"
                >
                  Buat Peta Pertama
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* Akses Cepat */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-medium text-[#111827]">
              Akses Cepat
            </h2>
          </div>

          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: '/app/riwayat',
                icon: History,
                judul: 'Cek Progres Urusan',
                ket: 'Pantau langkah yang sudah selesai dan tenggat aktif',
              },
              {
                href: '/app/template',
                icon: FileText,
                judul: 'Unduh Template Surat',
                ket: 'Surat kuasa, ahli waris, SPTJM, dan izin menumpang KK',
              },
              {
                href: '/app/lokasi',
                icon: MapPin,
                judul: 'Lokasi Kantor Malang',
                ket: 'Alamat, jam operasional, dan tautan Google Maps instansi',
              },
              {
                href: '/app/panduan',
                icon: BookOpen,
                judul: 'Panduan & FAQ',
                ket: 'Penjelasan prosedur dan perlindungan data pribadi',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="surface-card rounded-2xl p-4 transition-colors duration-150 hover:border-[#1d4ed8]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eff4ff] text-[#1d4ed8]">
                    <Icon size={17} strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-3 text-[15px] font-medium text-[#111827]">
                    {item.judul}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#4b5565]">{item.ket}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Catatan Keamanan */}
        <div className="flex items-start gap-3 rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 text-[13px] text-[#4b5565]">
          <CheckCircle2
            size={17}
            strokeWidth={1.5}
            className="mt-0.5 shrink-0 text-[#16a34a]"
          />
          <p>
            Seluruh penentuan prosedur dan urutan dokumen pada UrusSekali
            dijalankan oleh modul Rule Engine deterministik tanpa menyimpan data
            identitas kependudukan Anda.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
