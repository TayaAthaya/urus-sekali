import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  CheckCircle2,
  Clock,
  FileText,
  GitBranch,
  HeartHandshake,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import {
  FadeIn,
  FadeInItem,
  FadeInStagger,
  HoverCard,
} from '@/components/ui/MotionPrimitives';
import { INSTANSI_LIST, PERISTIWA_LIST } from '@/data/kota-malang-kb';

const FAQ_RINGKAS = [
  {
    id: 'faq-resmi',
    pertanyaan: 'Apakah UrusSekali menerbitkan Akta atau KK secara resmi?',
    jawaban:
      'Tidak. UrusSekali hanya menyusun urutan langkah, daftar berkas, tenggat pelaporan, dan draf surat. Pengajuan dan penerbitan dokumen tetap dilakukan di instansi terkait seperti Dispendukcapil Kota Malang (MPP Merdeka atau SIAPEL), KUA, BPJS, atau PT Taspen.',
  },
  {
    id: 'faq-privasi',
    pertanyaan: 'Apakah saya perlu menuliskan NIK, nomor KTP, atau nomor KK?',
    jawaban:
      'Tidak perlu. Anda cukup menuliskan kondisi secara umum tanpa data identitas. Jika ada deretan angka seperti NIK, nomor telepon, atau nomor rekening yang tidak sengaja tertulis, sistem otomatis menyamarkannya sebelum diproses.',
  },
  {
    id: 'faq-wilayah',
    pertanyaan: 'Apakah panduan dan lokasi kantornya khusus untuk Kota Malang?',
    jawaban:
      'Ya. Aturan dasar administrasi kependudukan berlaku nasional, tetapi alamat kantor, jam layanan, daftar 5 kecamatan, dan rujukan portal SIAPEL pada aplikasi ini disiapkan khusus untuk warga Kota Malang.',
  },
  {
    id: 'faq-syarat',
    pertanyaan:
      'Bagaimana jika saya belum tahu salah satu syarat atau ada perbedaan di loket?',
    jawaban:
      'Jika Anda memilih "Tidak tahu" pada pertanyaan klarifikasi, langkah terkait tetap ditampilkan sebagai langkah kondisional beserta cara mengeceknya. Bila syarat di loket berbeda, gunakan tombol "Lapor Perbedaan Syarat" di detail langkah agar segera ditinjau kurator.',
  },
] as const;

const IKON_PERISTIWA = {
  kematian: FileText,
  pernikahan: HeartHandshake,
  kelahiran: Baby,
  pindah: MapPin,
} as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#111827]">
      <PublicHeader />

      <main className="overflow-x-clip">
        {/* Hero Asimetris */}
        <section className="border-b border-slate-200/70 bg-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:py-24">
            <div className="min-w-0 lg:col-span-6">
              <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-slate-200/70 bg-[#f4f7fc] px-3.5 py-1.5 text-[13px] font-medium text-[#4b5565]">
                <MapPin
                  size={14}
                  strokeWidth={1.5}
                  className="shrink-0 text-[#1d4ed8]"
                />
                <span className="truncate">
                  Kota Malang · Berbasis Regulasi Resmi
                </span>
              </p>

              <h1 className="mt-6 text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#111827] sm:text-[48px] lg:text-[52px]">
                Satu Cerita,{' '}
                <span className="text-[#1d4ed8]">Semua Urusan Beres</span>
              </h1>

              <p className="mt-5 max-w-xl text-[16px] leading-[1.65] text-[#4b5565] sm:text-[18px]">
                Ceritakan peristiwa hidup yang sedang Anda alami. UrusSekali
                menyusun Peta Urusan berurutan beserta syarat dokumen, tenggat
                resmi, lokasi kantor di Kota Malang, dan draf surat siap pakai.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/app/buat"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1e40af] active:scale-[0.98]"
                >
                  Mulai Sekarang
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
                <Link
                  href="/app/peta/rencana-contoh-kematian"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-[#f4f7fc] px-6 text-[15px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#eef2f8]"
                >
                  Lihat Contoh Peta Urusan
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200/70 pt-7 sm:grid-cols-3 sm:gap-5">
                <div className="min-w-0">
                  <p className="font-mono-tabular whitespace-nowrap text-[18px] font-medium text-[#111827] sm:text-[19px]">
                    {PERISTIWA_LIST.length} Peristiwa
                  </p>
                  <p className="mt-1 text-[13px] text-[#6b7487]">
                    Kematian, nikah, lahir, pindah
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="font-mono-tabular whitespace-nowrap text-[18px] font-medium text-[#111827] sm:text-[19px]">
                    {INSTANSI_LIST.length} Lokasi
                  </p>
                  <p className="mt-1 text-[13px] text-[#6b7487]">
                    Direktori resmi Kota Malang
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="font-mono-tabular whitespace-nowrap text-[18px] font-medium text-[#111827] sm:text-[19px]">
                    0 Data KTP/KK
                  </p>
                  <p className="mt-1 text-[13px] text-[#6b7487]">
                    Tidak diminta atau disimpan
                  </p>
                </div>
              </div>
            </div>

            {/* Area Kanan Hero: Ilustrasi Utama UrusSekali Kota Malang */}
            <div className="min-w-0 lg:col-span-6">
              <div className="surface-card overflow-hidden rounded-2xl bg-[#f4f7fc]">
                <Image
                  src="/images/hero-urussekali.jpg"
                  alt="Ilustrasi warga Kota Malang memeriksa daftar urusan dokumen layanan publik berlatar Tugu Malang dan Balai Kota"
                  width={1200}
                  height={900}
                  priority
                  className="block h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Pratinjau Contoh Peta Urusan */}
        <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:pt-24">
          <div className="surface-card overflow-hidden rounded-2xl p-5 sm:p-8 lg:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <FadeIn className="min-w-0 lg:col-span-5">
                <span className="font-mono-tabular inline-block rounded-full bg-[#dcfce7] px-3 py-1 text-[12px] font-medium text-[#166534]">
                  Tersusun Otomatis
                </span>
                <h2 className="mt-4 text-[24px] font-semibold tracking-[-0.02em] text-[#111827] sm:text-[28px]">
                  Contoh Peta Urusan: Kematian Keluarga
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#4b5565]">
                  Dari satu cerita singkat, sistem langsung memetakan dokumen
                  mana yang harus terbit terlebih dahulu, langkah paralel, dan
                  kantor tujuan di Kota Malang.
                </p>

                <div className="mt-6 border-t border-slate-200/70 pt-5">
                  <p className="text-[12px] font-medium text-[#6b7487]">
                    Pilih peristiwa untuk langsung mencoba:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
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
                </div>
              </FadeIn>

              <FadeInStagger className="min-w-0 space-y-3 lg:col-span-7">
                {[
                  {
                    no: '1',
                    tahap: 'Tahap 1',
                    judul: 'Penerbitan Akta Kematian',
                    lokasi: 'Dispendukcapil Kota Malang (SIAPEL / MPP)',
                    meta: 'Tenggat 30 hari · Gratis',
                    aktif: true,
                  },
                  {
                    no: '2',
                    tahap: 'Tahap 2',
                    judul: 'Pembaruan Kartu Keluarga & Nonaktif BPJS',
                    lokasi: 'Dukcapil & BPJS Kesehatan Cabang Malang',
                    meta: 'Paralel setelah Akta terbit',
                    aktif: false,
                  },
                  {
                    no: '3',
                    tahap: 'Tahap 3',
                    judul: 'Klaim Jaminan Kematian & Pensiun Terusan',
                    lokasi: 'PT TASPEN Cabang Malang',
                    meta: 'Syarat Akta Kematian + KK Baru',
                    aktif: false,
                  },
                ].map((row) => (
                  <FadeInItem key={row.no} className="min-w-0">
                    <div
                      className={`flex min-w-0 items-start gap-3 rounded-xl p-3.5 sm:gap-3.5 sm:p-4 ${
                        row.aktif
                          ? 'bg-[#eff4ff]/70 ring-1 ring-[#1d4ed8]/20'
                          : 'bg-[#f4f7fc]'
                      }`}
                    >
                      <span
                        className={`font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-medium ${
                          row.aktif
                            ? 'bg-[#1d4ed8] text-white'
                            : 'bg-white text-[#111827]'
                        }`}
                      >
                        {row.no}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                          <p className="min-w-0 text-[14px] font-medium leading-snug text-[#111827]">
                            {row.judul}
                          </p>
                          <span className="font-mono-tabular shrink-0 text-[11px] text-[#6b7487]">
                            {row.tahap}
                          </span>
                        </div>
                        <p className="mt-0.5 break-words text-[12px] text-[#4b5565]">
                          {row.lokasi}
                        </p>
                        <p className="font-mono-tabular mt-1 break-words text-[11px] text-[#1d4ed8]">
                          {row.meta}
                        </p>
                      </div>
                    </div>
                  </FadeInItem>
                ))}
              </FadeInStagger>
            </div>
          </div>
        </section>

        {/* Peristiwa Hidup yang Didukung */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <FadeIn className="max-w-xl">
            <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111827] sm:text-[34px]">
              Cocok untuk Berbagai Peristiwa Hidup
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4b5565]">
              Pilih situasi yang sedang Anda hadapi untuk menyusun urutan
              pengurusan dokumen lintas instansi di Kota Malang.
            </p>
          </FadeIn>

          <FadeInStagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PERISTIWA_LIST.map((peristiwa) => {
              const Icon = IKON_PERISTIWA[peristiwa.id];
              return (
                <FadeInItem key={peristiwa.id} className="h-full">
                  <HoverCard className="h-full">
                    <Link
                      href={`/app/buat?peristiwa=${peristiwa.id}`}
                      className="surface-card group flex h-full flex-col justify-between rounded-2xl p-6 transition-colors duration-150 hover:border-[#1d4ed8]/40 lg:p-7"
                    >
                      <div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff4ff] text-[#1d4ed8]">
                          <Icon size={19} strokeWidth={1.5} />
                        </div>
                        <h3 className="mt-5 text-[17px] font-medium text-[#111827]">
                          {peristiwa.nama}
                        </h3>
                        <p className="mt-2 text-[14px] leading-relaxed text-[#4b5565]">
                          {peristiwa.deskripsi}
                        </p>
                      </div>
                      <div className="mt-6 flex items-center gap-1.5 text-[13px] font-medium text-[#1d4ed8]">
                        <span>Susun Peta Urusan</span>
                        <ArrowRight size={14} strokeWidth={1.5} />
                      </div>
                    </Link>
                  </HoverCard>
                </FadeInItem>
              );
            })}
          </FadeInStagger>
        </section>

        {/* Kenapa UrusSekali */}
        <section className="border-y border-slate-200/70 bg-white py-16 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-12">
              <FadeIn className="lg:col-span-4">
                <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111827] sm:text-[34px]">
                  Kenapa UrusSekali
                </h2>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#4b5565]">
                  Mengurus administrasi publik sering melelahkan karena satu
                  dokumen menjadi syarat dokumen lain di kantor yang berbeda.
                  UrusSekali memetakan ketergantungan tersebut secara pasti.
                </p>
                <Link
                  href="/app/kurator"
                  className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Lihat transparansi aturan layanan
                  <ArrowRight size={15} strokeWidth={1.5} />
                </Link>
              </FadeIn>

              <FadeInStagger className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
                {[
                  {
                    icon: GitBranch,
                    judul: 'Urutan Syarat yang Pasti',
                    isi: 'Sistem pemetaan otomatis memastikan Anda mengurus dokumen dasar lebih dulu dan mengetahui langkah mana yang bisa dikerjakan bersamaan.',
                  },
                  {
                    icon: Clock,
                    judul: 'Kalkulasi Tenggat Kalender',
                    isi: 'Menghitung otomatis batas waktu pelaporan seperti 30 hari Akta Kematian, 28 hari BPJS bayi, atau 10 hari kerja pendaftaran KUA.',
                  },
                  {
                    icon: CheckCircle2,
                    judul: 'Berkas Sekali Jalan per Kantor',
                    isi: 'Menggabungkan syarat dari beberapa prosedur di instansi yang sama (misal MPP Merdeka) sehingga Anda cukup datang satu kali dengan berkas lengkap.',
                  },
                  {
                    icon: ShieldCheck,
                    judul: 'Minimisasi Data Sesuai UU PDP',
                    isi: 'Tidak ada kolom NIK atau Nomor KK. Perlindungan data pribadi otomatis menyamarkan deretan angka sensitif sebelum analisis berlangsung.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <FadeInItem key={item.judul} className="h-full">
                      <div className="h-full rounded-2xl bg-[#f4f7fc] p-6 lg:p-7">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1d4ed8]">
                          <Icon size={18} strokeWidth={1.5} />
                        </div>
                        <h3 className="mt-4 text-[16px] font-medium text-[#111827]">
                          {item.judul}
                        </h3>
                        <p className="mt-2 text-[14px] leading-relaxed text-[#4b5565]">
                          {item.isi}
                        </p>
                      </div>
                    </FadeInItem>
                  );
                })}
              </FadeInStagger>
            </div>
          </div>
        </section>

        {/* Direktori Instansi Kota Malang Preview */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <FadeIn className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111827] sm:text-[32px]">
                Direktori Kantor Layanan Kota Malang
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#4b5565]">
                Alamat, jam operasional, nomor kontak, dan tautan peta resmi
                instansi pelayanan publik di Kota Malang.
              </p>
            </div>
            <Link
              href="/app/lokasi"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-4 text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#eef2f8]"
            >
              Lihat Semua {INSTANSI_LIST.length} Lokasi
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </FadeIn>

          <FadeInStagger className="mt-10 grid gap-6 md:grid-cols-3">
            {INSTANSI_LIST.slice(0, 3).map((inst) => (
              <FadeInItem key={inst.id} className="h-full">
                <HoverCard className="h-full">
                  <div className="surface-card h-full rounded-2xl p-6 lg:p-7">
                    <span className="inline-block rounded-full bg-[#eff4ff] px-3 py-1 text-[11px] font-medium text-[#1d4ed8]">
                      {inst.kategori === 'dukcapil'
                        ? 'Dispendukcapil'
                        : inst.kategori === 'kecamatan'
                          ? 'Kecamatan'
                          : inst.kategori === 'kua'
                            ? 'KUA / Kemenag'
                            : inst.kategori === 'bpjs'
                              ? 'BPJS'
                              : inst.kategori === 'taspen'
                                ? 'PT Taspen'
                                : 'Kelurahan'}
                    </span>
                    <h3 className="mt-4 text-[16px] font-medium text-[#111827]">
                      {inst.nama}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#4b5565]">
                      {inst.alamat}
                    </p>
                    <p className="mt-3 text-[12px] text-[#6b7487]">
                      {inst.jam_layanan}
                    </p>
                  </div>
                </HoverCard>
              </FadeInItem>
            ))}
          </FadeInStagger>
        </section>

        {/* FAQ Ringkas */}
        <section className="border-t border-slate-200/70 bg-white py-16 lg:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <FadeIn className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111827]">
                  Pertanyaan yang Sering Diajukan
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[#4b5565]">
                  Penjelasan singkat mengenai cakupan wilayah, keamanan data,
                  dan cara kerja UrusSekali.
                </p>
              </div>
              <Link
                href="/app/panduan"
                className="text-[14px] font-medium text-[#1d4ed8] hover:underline"
              >
                Buka semua FAQ
              </Link>
            </FadeIn>

            <FadeInStagger className="mt-8 space-y-3">
              {FAQ_RINGKAS.map((faq) => (
                <FadeInItem key={faq.id}>
                  <details className="group rounded-2xl bg-[#f4f7fc] px-6 py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-[#111827]">
                      <span>{faq.pertanyaan}</span>
                      <span className="font-mono-tabular shrink-0 text-[18px] text-[#6b7487] transition-transform duration-150 group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-[#4b5565]">
                      {faq.jawaban}
                    </p>
                  </details>
                </FadeInItem>
              ))}
            </FadeInStagger>

            {/* Banner CTA Penutup */}
            <FadeIn className="mt-12">
              <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#eff4ff] p-6 sm:flex-row sm:items-center lg:p-8">
                <div className="max-w-xl">
                  <h3 className="text-[19px] font-semibold text-[#111827]">
                    Siap menyusun Peta Urusan pribadi Anda?
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#4b5565]">
                    Ceritakan situasi Anda dalam bahasa sehari-hari dan dapatkan
                    checklist terurut dalam hitungan detik.
                  </p>
                </div>
                <Link
                  href="/app/buat"
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#1d4ed8] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af]"
                >
                  Mulai Sekarang
                  <ArrowRight size={15} strokeWidth={1.5} />
                </Link>
              </div>
            </FadeIn>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
