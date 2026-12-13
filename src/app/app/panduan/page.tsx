'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Globe,
  Mail,
  MessageCircle,
  Search,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { FAQ_LIST, PANDUAN_LIST } from '@/data/panduan-faq';

export default function PanduanFaqPage() {
  const [cari, setCari] = useState('');
  const [kategoriFaq, setKategoriFaq] = useState<string>('Semua');

  const panduanTersaring = useMemo(() => {
    if (!cari.trim()) return PANDUAN_LIST;
    const q = cari.toLowerCase();
    return PANDUAN_LIST.filter(
      (p) =>
        p.judul.toLowerCase().includes(q) ||
        p.ringkasan.toLowerCase().includes(q) ||
        p.poin_utama.some((pt) => pt.toLowerCase().includes(q))
    );
  }, [cari]);

  const faqTersaring = useMemo(() => {
    return FAQ_LIST.filter((f) => {
      if (kategoriFaq !== 'Semua' && f.kategori !== kategoriFaq) return false;
      if (cari.trim()) {
        const q = cari.toLowerCase();
        return (
          f.pertanyaan.toLowerCase().includes(q) ||
          f.jawaban.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [kategoriFaq, cari]);

  return (
    <AppShell pageTitle="Panduan & Pusat Bantuan">
      <div className="space-y-8 animate-enter">
        {/* Header & Search */}
        <div className="surface-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col-reverse items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="min-w-0 flex-1">
              <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#111827] sm:text-[24px]">
                Panduan Prosedur &amp; FAQ
              </h1>
              <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-[#4b5565]">
                Pelajari alur administrasi resmi di Kota Malang dan temukan
                jawaban atas pertanyaan yang sering diajukan.
              </p>
              <div className="relative mt-5 w-full max-w-sm">
                <Search
                  size={15}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7487]"
                />
                <input
                  type="search"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari topik atau pertanyaan"
                  className="h-10 w-full rounded-xl border border-slate-200/80 bg-[#f4f7fc] pl-9 pr-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mx-auto w-full max-w-[280px] shrink-0 overflow-hidden rounded-2xl border border-slate-200/70 bg-[#f4f7fc] md:mx-0 md:max-w-[240px]">
              <Image
                src="/images/panduan-ceklis.jpg"
                alt="Ilustrasi papan ceklis dokumen dan perisai perlindungan data untuk panduan layanan publik"
                width={800}
                height={600}
                priority
                className="block h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Bagian Panduan */}
        <section>
          <h2 className="text-[18px] font-medium text-[#111827]">
            Panduan Ringkas Peristiwa Hidup
          </h2>
          {panduanTersaring.length > 0 ? (
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {panduanTersaring.map((item, idx) => {
                const rentangPenuh =
                  panduanTersaring.length % 2 === 1 &&
                  idx === panduanTersaring.length - 1;
                return (
                  <article
                    key={item.id}
                    className={`surface-card flex flex-col justify-between rounded-2xl p-5 ${
                      rentangPenuh ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[12px] text-[#6b7487]">
                        <span className="rounded bg-[#eff4ff] px-2 py-0.5 font-medium text-[#1d4ed8]">
                          {item.kategori}
                        </span>
                        <span>{item.waktu_baca}</span>
                      </div>
                      <h3 className="mt-3 text-[16px] font-medium text-[#111827]">
                        {item.judul}
                      </h3>
                      <p className="mt-1.5 text-[13px] text-[#4b5565]">
                        {item.ringkasan}
                      </p>
                      <ul className="mt-3 space-y-1.5 border-t border-[rgba(17,24,39,0.08)] pt-3 text-[13px] text-[#4b5565]">
                        {item.poin_utama.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <BookOpen
                              size={14}
                              strokeWidth={1.5}
                              className="mt-1 shrink-0 text-[#1d4ed8]"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[rgba(17,24,39,0.08)] pt-3 text-[12px]">
                      <span className="min-w-0 text-[#6b7487]">
                        {item.sumber}
                      </span>
                      {item.peristiwa_id && (
                        <Link
                          href={`/app/buat?peristiwa=${item.peristiwa_id}`}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-[#1d4ed8] hover:underline"
                        >
                          Susun Rencana
                          <ArrowRight
                            size={13}
                            strokeWidth={1.5}
                            className="shrink-0"
                          />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="surface-card mt-3 rounded-2xl p-6 text-center">
              <p className="text-[14px] font-medium text-[#111827]">
                Belum ada panduan yang cocok dengan pencarian Anda.
              </p>
              <button
                type="button"
                onClick={() => setCari('')}
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 text-[13px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
              >
                Hapus Pencarian
              </button>
            </div>
          )}
        </section>

        {/* Bagian FAQ */}
        <section>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-[18px] font-medium text-[#111827]">
              Pertanyaan Umum (FAQ)
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Semua',
                'Umum',
                'Administrasi',
                'Privasi & Keamanan',
                'Teknis',
              ].map((kat) => (
                <button
                  key={kat}
                  type="button"
                  onClick={() => setKategoriFaq(kat)}
                  className={`rounded-lg px-3 py-1 text-[12px] font-medium ${
                    kategoriFaq === kat
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-white text-[#4b5565] hover:bg-[#eceff4]'
                  }`}
                >
                  {kat}
                </button>
              ))}
            </div>
          </div>

          {faqTersaring.length > 0 ? (
            <div className="mt-3 divide-y divide-[rgba(17,24,39,0.08)] rounded-2xl border border-[rgba(17,24,39,0.08)] bg-white">
              {faqTersaring.map((faq) => (
                <details key={faq.id} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-[#111827]">
                    <span>{faq.pertanyaan}</span>
                    <span className="font-mono-tabular text-[16px] text-[#6b7487] transition-transform duration-150 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#4b5565]">
                    {faq.jawaban}
                  </p>
                </details>
              ))}
            </div>
          ) : (
            <div className="surface-card mt-3 rounded-2xl p-6 text-center">
              <p className="text-[14px] font-medium text-[#111827]">
                Belum ada pertanyaan umum yang cocok dengan kata kunci tersebut.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCari('');
                  setKategoriFaq('Semua');
                }}
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 text-[13px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
              >
                Tampilkan Semua FAQ
              </button>
            </div>
          )}
        </section>

        {/* Hubungi Kami */}
        <section
          id="kontak"
          className="surface-card rounded-2xl p-5 sm:p-6"
        >
          <h2 className="text-[18px] font-medium text-[#111827]">
            Saluran Bantuan & Pembaruan Informasi
          </h2>
          <p className="mt-1 text-[14px] text-[#4b5565]">
            Jika menemui perbedaan syarat di loket lapangan Kota Malang,
            gunakan fitur Lapor Perbedaan Syarat atau hubungi kanal berikut.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#f5f7fa] p-4">
              <Mail size={17} strokeWidth={1.5} className="text-[#1d4ed8]" />
              <p className="mt-2 text-[14px] font-medium text-[#111827]">
                Email Kurasi
              </p>
              <p className="mt-0.5 text-[13px] text-[#4b5565]">
                kurasi@urussekali.id
              </p>
            </div>
            <div className="min-w-0 rounded-xl bg-[#f5f7fa] p-4">
              <Globe size={17} strokeWidth={1.5} className="text-[#1d4ed8]" />
              <p className="mt-2 text-[14px] font-medium text-[#111827]">
                Halo Dispendukcapil Malang
              </p>
              <a
                href="https://dispendukcapil.malangkota.go.id"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 block break-all text-[13px] font-medium text-[#1d4ed8] hover:underline"
              >
                dispendukcapil.malangkota.go.id
              </a>
            </div>
            <div className="rounded-xl bg-[#f5f7fa] p-4">
              <MessageCircle
                size={17}
                strokeWidth={1.5}
                className="text-[#1d4ed8]"
              />
              <p className="mt-2 text-[14px] font-medium text-[#111827]">
                Care Center BPJS & Taspen
              </p>
              <p className="mt-0.5 text-[13px] text-[#4b5565]">
                BPJS 165 · Taspen 1500919
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
