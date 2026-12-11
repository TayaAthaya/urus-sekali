import React from 'react';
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
import { MalangSkylineVisual } from '@/components/brand/MalangSkylineVisual';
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
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827]">
      <PublicHeader />

      <main className="overflow-x-clip">
        {/* Hero Asimetris */}
        <section className="border-b border-[rgba(17,24,39,0.08)] bg-white">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="min-w-0 lg:col-span-6">
              <p className="inline-flex max-w-full items-center gap-2 rounded-md border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] px-3 py-1 text-[13px] font-medium text-[#4b5565]">
                <MapPin size={14} strokeWidth={1.5} className="shrink-0 text-[#1d4ed8]" />
                <span className="truncate">Kota Malang · Berbasis Regulasi Resmi</span>
              </p>

              <h1 className="mt-5 text-[34px] font-medium leading-[1.08] tracking-[-0.03em] text-[#111827] sm:text-[48px] lg:text-[54px]">
                Satu Cerita, Semua Urusan Beres
              </h1>

              <p className="mt-4 max-w-xl text-[16px] leading-[1.6] text-[#4b5565] sm:mt-5 sm:text-[18px]">
                Ceritakan peristiwa hidup yang sedang Anda alami. UrusSekali
                menyusun Peta Urusan berurutan beserta syarat dokumen, tenggat
                resmi, lokasi kantor di Kota Malang, dan draf surat siap pakai.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/app/buat"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-5 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1e40af] active:scale-[0.98]"
                >
                  Mulai Sekarang
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
                <Link
                  href="/app/peta/rencana-contoh-kematian"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#f5f7fa] px-5 text-[15px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#eceff4]"
                >
                  Lihat Contoh Peta Urusan
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[rgba(17,24,39,0.08)] pt-6 sm:grid-cols-3">
                <div>
                  <p className="font-mono-tabular text-[18px] font-medium text-[#111827] sm:text-[20px]">
                    {PERISTIWA_LIST.length} Peristiwa
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#6b7487] sm:text-[13px]">
                    Kematian, nikah, lahir, pindah
                  </p>
                </div>
                <div>
                  <p className="font-mono-tabular text-[18px] font-medium text-[#111827] sm:text-[20px]">
                    {INSTANSI_LIST.length} Lokasi
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#6b7487] sm:text-[13px]">
                    Direktori resmi Kota Malang
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="font-mono-tabular text-[18px] font-medium text-[#111827] sm:text-[20px]">
                    0 Data KTP/KK
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#6b7487] sm:text-[13px]">
                    Tidak diminta atau disimpan
                  </p>
                </div>
              </div>
            </div>

            {/* Product Moment + Editorial Malang Skyline */}
            <div className="min-w-0 lg:col-span-6">
              <div className="surface-card overflow-hidden rounded-2xl bg-[#f5f7fa]">
                <div className="border-b border-[rgba(17,24,39,0.08)] bg-white px-4 pt-4 sm:px-5 sm:pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6b7487]">
                    <span>Contoh Peta Urusan · Kematian Keluarga</span>
                    <span className="font-mono-tabular rounded bg-[#dcfce7] px-2 py-0.5 font-medium text-[#166534]">
                      Tersusun Otomatis
                    </span>
                  </div>
                  <MalangSkylineVisual className="mt-2 block h-auto w-full max-w-full" />
                </div>

                <div className="p-5">
                  <div className="space-y-2.5">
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
                      <div
                        key={row.no}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                          row.aktif
                            ? 'border-[#1d4ed8]/30 bg-white'
                            : 'border-[rgba(17,24,39,0.08)] bg-white/80'
                        }`}
                      >
                        <span
                          className={`font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-medium ${
                            row.aktif
                              ? 'bg-[#1d4ed8] text-white'
                              : 'bg-[#eceff4] text-[#111827]'
                          }`}
                        >
                          {row.no}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[14px] font-medium text-[#111827]">
                              {row.judul}
                            </p>
                            <span className="font-mono-tabular shrink-0 text-[11px] text-[#6b7487]">
                              {row.tahap}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] text-[#4b5565]">
                            {row.lokasi}
                          </p>
                          <p className="font-mono-tabular mt-1 text-[11px] text-[#1d4ed8]">
                            {row.meta}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(17,24,39,0.08)] pt-4">
                    <span className="text-[12px] text-[#4b5565]">
                      Pilih peristiwa untuk langsung mencoba:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PERISTIWA_LIST.map((p) => (
                        <Link
                          key={p.id}
                          href={`/app/buat?peristiwa=${p.id}`}
                          className="rounded-md border border-[rgba(17,24,39,0.1)] bg-white px-2.5 py-1 text-[12px] font-medium text-[#111827] hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
                        >
                          {p.labelSingkat}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Peristiwa Hidup yang Didukung */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="max-w-2xl">
            <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#111827] sm:text-[32px]">
              Cocok untuk Berbagai Peristiwa Hidup
            </h2>
            <p className="mt-2 text-[15px] text-[#4b5565]">
              Pilih situasi yang sedang Anda hadapi untuk menyusun urutan
              pengurusan dokumen lintas instansi di Kota Malang.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PERISTIWA_LIST.map((peristiwa) => {
              const Icon = IKON_PERISTIWA[peristiwa.id];
              return (
                <Link
                  key={peristiwa.id}
                  href={`/app/buat?peristiwa=${peristiwa.id}`}
                  className="surface-card group flex flex-col justify-between rounded-2xl p-5 transition-colors duration-150 hover:border-[#1d4ed8]"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eff4ff] text-[#1d4ed8]">
                      <Icon size={18} strokeWidth={1.5} />
                    </div>
                    <h3 className="mt-4 text-[17px] font-medium text-[#111827]">
                      {peristiwa.nama}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#4b5565]">
                      {peristiwa.deskripsi}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center gap-1.5 text-[13px] font-medium text-[#1d4ed8]">
                    <span>Susun Peta Urusan</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Kenapa UrusSekali */}
        <section className="border-y border-[rgba(17,24,39,0.08)] bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#111827] sm:text-[32px]">
                  Kenapa UrusSekali
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#4b5565]">
                  Mengurus administrasi publik sering melelahkan karena satu
                  dokumen menjadi syarat dokumen lain di kantor yang berbeda.
                  UrusSekali memetakan ketergantungan tersebut secara pasti.
                </p>
                <Link
                  href="/app/kurator"
                  className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Lihat cara kerja Rule Engine kami
                  <ArrowRight size={15} strokeWidth={1.5} />
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                {[
                  {
                    icon: GitBranch,
                    judul: 'Urutan Syarat Deterministik',
                    isi: 'Algoritma graf ketergantungan memastikan Anda mengurus dokumen hulu lebih dulu dan mengetahui langkah mana yang bisa dikerjakan paralel.',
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
                    isi: 'Tidak ada kolom NIK atau Nomor KK. Penyaring PII otomatis menyamarkan deretan angka sensitif sebelum analisis berlangsung.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.judul}
                      className="rounded-2xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-5"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#1d4ed8] shadow-xs">
                        <Icon size={17} strokeWidth={1.5} />
                      </div>
                      <h3 className="mt-3.5 text-[16px] font-medium text-[#111827]">
                        {item.judul}
                      </h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#4b5565]">
                        {item.isi}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Direktori Instansi Kota Malang Preview */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#111827] sm:text-[30px]">
                Direktori Kantor Layanan Kota Malang
              </h2>
              <p className="mt-1.5 text-[15px] text-[#4b5565]">
                Alamat, jam operasional, nomor kontak, dan tautan peta resmi
                instansi pelayanan publik di Kota Malang.
              </p>
            </div>
            <Link
              href="/app/lokasi"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 text-[13px] font-medium text-[#111827] hover:bg-[#eceff4]"
            >
              Lihat Semua {INSTANSI_LIST.length} Lokasi
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {INSTANSI_LIST.slice(0, 3).map((inst) => (
              <div key={inst.id} className="surface-card rounded-2xl p-5">
                <span className="rounded bg-[#eff4ff] px-2 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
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
                <h3 className="mt-2.5 text-[16px] font-medium text-[#111827]">
                  {inst.nama}
                </h3>
                <p className="mt-1.5 text-[13px] text-[#4b5565]">
                  {inst.alamat}
                </p>
                <p className="mt-2 text-[12px] text-[#6b7487]">
                  {inst.jam_layanan}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Ringkas */}
        <section className="border-t border-[rgba(17,24,39,0.08)] bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-[26px] font-medium tracking-[-0.02em] text-[#111827]">
                  Pertanyaan yang Sering Diajukan
                </h2>
                <p className="mt-1.5 text-[14px] text-[#4b5565]">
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
            </div>

            <div className="mt-6 divide-y divide-[rgba(17,24,39,0.08)] rounded-2xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa]">
              {FAQ_RINGKAS.map((faq) => (
                <details key={faq.id} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-[#111827]">
                    <span>{faq.pertanyaan}</span>
                    <span className="font-mono-tabular text-[16px] text-[#6b7487] group-open:rotate-45 transition-transform duration-150">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#4b5565]">
                    {faq.jawaban}
                  </p>
                </details>
              ))}
            </div>

            {/* Banner CTA Penutup */}
            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[rgba(17,24,39,0.08)] bg-[#eff4ff] p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-[18px] font-medium text-[#111827]">
                  Siap menyusun Peta Urusan pribadi Anda
                </h3>
                <p className="mt-1 text-[14px] text-[#4b5565]">
                  Ceritakan situasi Anda dalam bahasa sehari-hari dan dapatkan
                  checklist terurut dalam hitungan detik.
                </p>
              </div>
              <Link
                href="/app/buat"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#1d4ed8] px-5 text-[14px] font-medium text-white hover:bg-[#1e40af]"
              >
                Mulai Sekarang
                <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
