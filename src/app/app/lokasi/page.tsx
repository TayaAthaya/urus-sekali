'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Search,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { INSTANSI_LIST, InfoInstansi } from '@/data/kota-malang-kb';

const MalangInteractiveMap = dynamic(
  () =>
    import('@/components/lokasi/MalangInteractiveMap').then(
      (mod) => mod.MalangInteractiveMap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full items-center justify-center rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] text-[13px] text-[#6b7487] sm:h-[400px]">
        Memuat peta Kota Malang...
      </div>
    ),
  }
);

const KATEGORI_FILTER: Array<{
  id: 'semua' | InfoInstansi['kategori'];
  label: string;
}> = [
  { id: 'semua', label: 'Semua Instansi' },
  { id: 'dukcapil', label: 'Dispendukcapil' },
  { id: 'kecamatan', label: 'Kecamatan' },
  { id: 'kua', label: 'KUA / Kemenag' },
  { id: 'bpjs', label: 'BPJS' },
  { id: 'taspen', label: 'PT Taspen' },
  { id: 'kelurahan', label: 'Kelurahan' },
];

function resolveInitialInstansiId(lokasiParam: string | null): string {
  if (lokasiParam && INSTANSI_LIST.some((inst) => inst.id === lokasiParam)) {
    return lokasiParam;
  }
  return INSTANSI_LIST[0].id;
}

function LokasiContent() {
  const searchParams = useSearchParams();
  const lokasiParam = searchParams.get('lokasi');
  const [kategori, setKategori] = useState<'semua' | InfoInstansi['kategori']>(
    'semua'
  );
  const [cari, setCari] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() =>
    resolveInitialInstansiId(lokasiParam)
  );

  useEffect(() => {
    if (lokasiParam && INSTANSI_LIST.some((inst) => inst.id === lokasiParam)) {
      setKategori('semua');
      setCari('');
      setSelectedId(lokasiParam);
    }
  }, [lokasiParam]);

  const daftarTersaring = useMemo(() => {
    return INSTANSI_LIST.filter((inst) => {
      if (kategori !== 'semua' && inst.kategori !== kategori) return false;
      if (cari.trim()) {
        const q = cari.toLowerCase();
        return (
          inst.nama.toLowerCase().includes(q) ||
          inst.alamat.toLowerCase().includes(q) ||
          inst.layanan_unggulan.some((l) => l.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [kategori, cari]);

  const instansiTerpilih =
    daftarTersaring.find((i) => i.id === selectedId) ??
    daftarTersaring[0] ??
    null;

  const resetFilterLokasi = () => {
    setKategori('semua');
    setCari('');
  };

  return (
      <div className="space-y-6 animate-enter">
        {/* Header Pencarian */}
        <div className="surface-card rounded-2xl p-5 sm:p-6">
          <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#111827]">
            Direktori Lokasi & Layanan Kota Malang
          </h1>
          <p className="mt-1 text-[14px] text-[#4b5565]">
            Alamat fisik, jam operasional, dan tautan Google Maps resmi kantor
            pelayanan publik di wilayah Kota Malang.
          </p>

          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[rgba(17,24,39,0.08)] pt-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-1.5">
              {KATEGORI_FILTER.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setKategori(item.id)}
                  className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    kategori === item.id
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-[#f5f7fa] text-[#4b5565] hover:bg-[#eceff4] hover:text-[#111827]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                size={15}
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7487]"
              />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari kantor atau jalan"
                className="h-9 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white pl-9 pr-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Peta Interaktif Kota Malang + Detail Pilihan */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-card min-w-0 rounded-2xl p-4 sm:p-5 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-medium text-[#111827]">
                Peta Interaktif Instansi Kota Malang
              </h2>
              <span className="text-[12px] text-[#6b7487]">
                Geser, perbesar, atau klik pin pada peta
              </span>
            </div>

            <MalangInteractiveMap
              instansiList={daftarTersaring}
              selectedId={instansiTerpilih?.id ?? ''}
              onSelect={(id) => setSelectedId(id)}
            />

            {instansiTerpilih && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-[#f5f7fa] px-3 py-2 text-[12px]">
                <span className="truncate font-medium text-[#111827]">
                  Pin terpilih: {instansiTerpilih.nama}
                </span>
                <span className="font-mono-tabular shrink-0 text-[#6b7487]">
                  {daftarTersaring.length} lokasi
                </span>
              </div>
            )}
          </div>

          {/* Kartu Sorotan Instansi Terpilih */}
          <div className="surface-card flex min-w-0 flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
            {instansiTerpilih ? (
              <>
                <div>
                  <div className="relative mb-4 aspect-video w-full overflow-hidden rounded-2xl border border-slate-200/70 bg-[#f4f7fc]">
                    <Image
                      src="/images/lokasi-layanan.jpg"
                      alt="Ilustrasi gedung kantor layanan publik Kota Malang dengan penanda lokasi"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </div>
                  <span className="inline-block rounded-full bg-[#eff4ff] px-3 py-1 text-[12px] font-medium text-[#1d4ed8]">
                    {instansiTerpilih.wilayah_kecamatan
                      ? `Kecamatan ${instansiTerpilih.wilayah_kecamatan}`
                      : 'Layanan Se-Kota Malang'}
                  </span>
                  <h2 className="mt-3 text-[19px] font-medium text-[#111827]">
                    {instansiTerpilih.nama}
                  </h2>

                  <div className="mt-4 space-y-2.5 text-[13px] text-[#4b5565]">
                    <p className="flex items-start gap-2.5">
                      <MapPin
                        size={16}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-[#1d4ed8]"
                      />
                      <span>{instansiTerpilih.alamat}</span>
                    </p>
                    <p className="flex items-start gap-2.5">
                      <Clock
                        size={16}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-[#1d4ed8]"
                      />
                      <span>{instansiTerpilih.jam_layanan}</span>
                    </p>
                    <p className="flex items-start gap-2.5">
                      <Phone
                        size={16}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-[#1d4ed8]"
                      />
                      <span>{instansiTerpilih.kontak}</span>
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[rgba(17,24,39,0.08)] pt-4">
                    <p className="text-[12px] font-medium text-[#6b7487]">
                      Layanan Utama
                    </p>
                    <ul className="mt-2 space-y-1.5 text-[13px] text-[#111827]">
                      {instansiTerpilih.layanan_unggulan.map((l) => (
                        <li key={l} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1d4ed8]" />
                          <span>{l}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <a
                  href={instansiTerpilih.maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-4 text-[14px] font-medium text-white hover:bg-[#1e40af]"
                >
                  <span>Buka Lokasi di Google Maps</span>
                  <ExternalLink size={15} strokeWidth={1.5} />
                </a>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <MapPin
                  size={28}
                  strokeWidth={1.5}
                  className="text-[#6b7487]"
                />
                <h2 className="mt-3 text-[16px] font-medium text-[#111827]">
                  Lokasi tidak ditemukan
                </h2>
                <p className="mt-1 max-w-xs text-[13px] text-[#4b5565]">
                  Belum ada kantor layanan yang cocok dengan filter atau kata
                  kunci pencarian Anda.
                </p>
                <button
                  type="button"
                  onClick={resetFilterLokasi}
                  className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-[#1d4ed8] px-4 text-[13px] font-medium text-white hover:bg-[#1e40af]"
                >
                  Tampilkan Semua Lokasi
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Grid Semua Instansi */}
        {daftarTersaring.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {daftarTersaring.map((inst) => {
              const aktif = instansiTerpilih?.id === inst.id;
              return (
                <div
                  key={inst.id}
                  onClick={() => setSelectedId(inst.id)}
                  className={`surface-card cursor-pointer rounded-2xl p-5 transition-colors duration-150 ${
                    aktif ? 'border-[#1d4ed8] bg-[#eff4ff]/40' : 'hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#eceff4] px-2 py-0.5 text-[11px] font-medium text-[#4b5565]">
                      {inst.wilayah_kecamatan ?? 'Kota Malang'}
                    </span>
                    <a
                      href={inst.maps_url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1d4ed8] hover:underline"
                    >
                      Maps
                      <ExternalLink size={12} strokeWidth={1.5} />
                    </a>
                  </div>
                  <h3 className="mt-2.5 text-[15px] font-medium text-[#111827]">
                    {inst.nama}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#4b5565]">{inst.alamat}</p>
                  <p className="mt-2 text-[12px] text-[#6b7487]">
                    {inst.jam_layanan}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="surface-card rounded-2xl p-6 text-center">
            <p className="text-[14px] font-medium text-[#111827]">
              Tidak ada daftar lokasi yang sesuai pencarian.
            </p>
            <p className="mt-1 text-[13px] text-[#4b5565]">
              Coba hapus kata kunci atau pilih kategori Semua Instansi.
            </p>
            <button
              type="button"
              onClick={resetFilterLokasi}
              className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 text-[13px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>
  );
}

export default function LokasiPage() {
  return (
    <AppShell pageTitle="Lokasi & Layanan Kota Malang">
      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-6 text-[14px] text-[#4b5565]">
            Memuat direktori lokasi layanan Kota Malang...
          </div>
        }
      >
        <LokasiContent />
      </Suspense>
    </AppShell>
  );
}
