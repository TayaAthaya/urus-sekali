'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  History,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  FadeIn,
  FadeInItem,
  FadeInStagger,
  HoverCard,
} from '@/components/ui/MotionPrimitives';
import { VoiceInputButton } from '@/components/ui/VoiceInputButton';
import { PERISTIWA_LIST } from '@/data/kota-malang-kb';
import { deteksiPII } from '@/lib/security/pii-masker';
import {
  RencanaTersimpan,
  muatPreferensi,
  muatSemuaRencana,
} from '@/lib/storage/rencana-store';
import { useSpeechToText } from '@/lib/use-speech-to-text';

export default function AppDashboardPage() {
  const router = useRouter();
  const [cerita, setCerita] = useState('');
  const [namaSapaan, setNamaSapaan] = useState('Warga Malang');
  const [daftarRencana, setDaftarRencana] = useState<RencanaTersimpan[]>([]);

  useEffect(() => {
    setNamaSapaan(muatPreferensi().namaSapaan);
    setDaftarRencana(muatSemuaRencana());
  }, []);

  const {
    didukung: suaraDidukung,
    sedangMerekam,
    sedangMemproses,
    pesanError: errorSuara,
    mulai: mulaiRekam,
    berhenti: berhentiRekam,
    resetError: resetErrorSuara,
  } = useSpeechToText({
    onTranskrip: (teksLengkap) => {
      setCerita(teksLengkap.slice(0, 500));
    },
  });

  const infoPII = deteksiPII(cerita);

  const handleToggleSuara = () => {
    if (sedangMerekam) {
      berhentiRekam();
    } else {
      mulaiRekam(cerita);
    }
  };

  const handleSubmitCerita = (e: React.FormEvent) => {
    e.preventDefault();
    if (sedangMerekam) {
      berhentiRekam();
    }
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
      <div className="space-y-8">
        {/* Fokus Utama: Input Cerita Situasi */}
        <section className="surface-card rounded-2xl p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="max-w-2xl">
              <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#111827] sm:text-[28px]">
                Apa yang ingin Anda urus hari ini, {namaSapaan}?
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#4b5565] sm:text-[15px]">
                Ceritakan situasi Anda dalam bahasa sehari-hari tanpa
                menuliskan NIK atau nomor KK.
              </p>
            </div>
            <span className="font-mono-tabular shrink-0 self-start rounded-full bg-[#f4f7fc] px-3 py-1 text-[12px] font-medium text-[#4b5565]">
              Kota Malang
            </span>
          </div>

          <form onSubmit={handleSubmitCerita} className="mt-6">
            <div className="relative rounded-xl border border-slate-200/80 bg-[#f4f7fc] p-4 transition-colors duration-150 focus-within:border-[#1d4ed8] focus-within:bg-white">
              <textarea
                rows={3}
                maxLength={500}
                value={cerita}
                onChange={(e) => {
                  if (errorSuara) resetErrorSuara();
                  setCerita(e.target.value);
                }}
                placeholder='Contoh: "Ayah saya pensiunan PNS meninggal minggu lalu di Lowokwaru"'
                className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-[#111827] placeholder:text-[#6b7487] focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-tabular text-[12px] text-[#6b7487]">
                    {cerita.length}/500 karakter
                  </span>
                  {sedangMerekam && (
                    <span className="text-[12px] font-medium text-[#dc2626]">
                      Merekam suara... klik Berhenti jika selesai
                    </span>
                  )}
                  {sedangMemproses && (
                    <span className="text-[12px] font-medium text-[#1d4ed8]">
                      Mengubah suara menjadi teks...
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <VoiceInputButton
                    didukung={suaraDidukung}
                    sedangMerekam={sedangMerekam}
                    sedangMemproses={sedangMemproses}
                    onToggle={handleToggleSuara}
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1d4ed8] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af]"
                  >
                    <span>Susun Peta Urusan</span>
                    <Send size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>

            {errorSuara && (
              <p
                role="status"
                className="mt-3 rounded-xl border border-slate-200/80 bg-[#f4f7fc] px-3.5 py-2.5 text-[13px] text-[#4b5565]"
              >
                {errorSuara}
              </p>
            )}

            {infoPII.mengandungPII && (
              <div
                role="status"
                className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#b45309]/25 bg-[#fffbeb] px-4 py-2.5 text-[13px] leading-relaxed text-[#92400e]"
              >
                <ShieldCheck
                  size={16}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-[#b45309]"
                />
                <p>
                  Terdeteksi data sensitif ({infoPII.jenisTerdeteksi.join(', ')}
                  ). Data pribadi tersebut akan otomatis disamarkan sebelum
                  cerita Anda diproses.
                </p>
              </div>
            )}
          </form>

          {/* Chip Contoh Situasi Populer */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <span className="text-[12px] font-medium text-[#6b7487]">
              Situasi populer:
            </span>
            {PERISTIWA_LIST.map((p) => (
              <Link
                key={p.id}
                href={`/app/buat?peristiwa=${p.id}`}
                className="rounded-full border border-slate-200/80 bg-[#f4f7fc] px-3.5 py-1.5 text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:border-[#1d4ed8] hover:bg-[#eff4ff] hover:text-[#1d4ed8]"
              >
                {p.labelSingkat}
              </Link>
            ))}
          </div>
        </section>

        {/* Banner Lokal Kota Malang & Peta Urusan Terakhir */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 lg:col-span-7">
            <Image
              src="/images/banner-malang.jpg"
              alt="Ilustrasi Tugu Malang dan Balai Kota Malang untuk layanan publik warga Kota Malang"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover object-right"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f4f7fc]/95 via-[#f4f7fc]/85 to-[#f4f7fc]/25 md:from-[#f4f7fc] md:via-[#f4f7fc]/85 md:to-transparent"
            />
            <div className="relative z-10 max-w-md">
              <span className="inline-block rounded-full bg-[#eff4ff] px-3 py-1 text-[12px] font-medium text-[#1d4ed8]">
                Fokus Layanan Daerah
              </span>
              <h2 className="mt-3 text-[20px] font-semibold tracking-[-0.01em] text-[#111827]">
                Tersedia untuk Seluruh Warga Kota Malang
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[#4b5565]">
                Mencakup Dispendukcapil (MPP Merdeka &amp; portal SIAPEL), 5
                kantor kecamatan, KUA, BPJS Kesehatan, BPJS Ketenagakerjaan,
                serta PT Taspen Cabang Malang.
              </p>
              <Link
                href="/app/lokasi"
                className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-4 text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#f4f7fc]"
              >
                Lihat Direktori Lokasi
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </section>

          {/* Kartu Peta Urusan Terakhir */}
          <section className="surface-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5">
            {rencanaAktif ? (
              <>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-[#6b7487]">
                      Peta Urusan Terakhir
                    </span>
                    <span className="font-mono-tabular rounded-full bg-[#eff4ff] px-2.5 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                      {rencanaAktif.langkahSelesaiIds.length}/
                      {rencanaAktif.hasilPeta.total_langkah} selesai
                    </span>
                  </div>
                  <h2 className="mt-3 text-[18px] font-semibold text-[#111827]">
                    {rencanaAktif.judul}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#4b5565]">
                    {rencanaAktif.narasiTersamarkan}
                  </p>
                </div>

                <div className="mt-6">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef2f8]">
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
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <Link
                      href={`/app/peta/${rencanaAktif.id}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1d4ed8] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af]"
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
                  <div className="mb-4 w-full max-w-[200px] overflow-hidden rounded-2xl border border-slate-200/70 bg-[#f4f7fc]">
                    <Image
                      src="/images/panduan-ceklis.jpg"
                      alt="Ilustrasi ceklis dokumen siap disusun untuk Peta Urusan baru"
                      width={800}
                      height={600}
                      className="block h-auto w-full object-cover"
                    />
                  </div>
                  <h2 className="text-[18px] font-semibold text-[#111827]">
                    Belum Ada Peta Urusan Aktif
                  </h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#4b5565]">
                    Mulai dengan menceritakan peristiwa hidup Anda di formulir
                    atas atau pilih peristiwa pada halaman buat rencana.
                  </p>
                </div>
                <Link
                  href="/app/buat"
                  className="mt-6 inline-flex h-10 w-fit items-center gap-1.5 rounded-xl bg-[#1d4ed8] px-4 text-[13px] font-medium text-white hover:bg-[#1e40af]"
                >
                  Buat Peta Pertama
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* Akses Cepat */}
        <section>
          <FadeIn className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#111827]">
              Akses Cepat
            </h2>
          </FadeIn>

          <FadeInStagger className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                <FadeInItem key={item.href} className="h-full">
                  <HoverCard className="h-full">
                    <Link
                      href={item.href}
                      className="surface-card block h-full rounded-2xl p-6 transition-colors duration-150 hover:border-[#1d4ed8]/40"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eff4ff] text-[#1d4ed8]">
                        <Icon size={18} strokeWidth={1.5} />
                      </div>
                      <h3 className="mt-4 text-[15px] font-medium text-[#111827]">
                        {item.judul}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#4b5565]">
                        {item.ket}
                      </p>
                    </Link>
                  </HoverCard>
                </FadeInItem>
              );
            })}
          </FadeInStagger>
        </section>

        {/* Catatan Keamanan */}
        <FadeIn>
          <div className="surface-card flex items-start gap-3 rounded-2xl p-5 text-[13px] leading-relaxed text-[#4b5565]">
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
        </FadeIn>
      </div>
    </AppShell>
  );
}
