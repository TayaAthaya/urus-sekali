'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  RencanaTersimpan,
  hapusRencana,
  muatSemuaRencana,
} from '@/lib/storage/rencana-store';
import { formatTanggalIndonesia } from '@/lib/utils/format';

export default function RiwayatPage() {
  const [daftar, setDaftar] = useState<RencanaTersimpan[]>([]);
  const [filterStatus, setFilterStatus] = useState<
    'semua' | 'proses' | 'selesai'
  >('semua');
  const [cari, setCari] = useState('');

  useEffect(() => {
    setDaftar(muatSemuaRencana());
  }, []);

  const daftarTersaring = useMemo(() => {
    return daftar.filter((item) => {
      const total = item.hasilPeta.langkah.length;
      const selesai = item.langkahSelesaiIds.length;
      const sudahTuntas = total > 0 && selesai >= total;

      if (filterStatus === 'selesai' && !sudahTuntas) return false;
      if (filterStatus === 'proses' && sudahTuntas) return false;

      if (cari.trim()) {
        const q = cari.toLowerCase();
        return (
          item.judul.toLowerCase().includes(q) ||
          item.narasiTersamarkan.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [daftar, filterStatus, cari]);

  const handleHapus = (id: string) => {
    setDaftar(hapusRencana(id));
  };

  return (
    <AppShell pageTitle="Riwayat Urusan">
      <div className="space-y-6 animate-enter">
        <div className="surface-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#111827]">
                Riwayat Urusan
              </h1>
              <p className="mt-1 text-[14px] text-[#4b5565]">
                Pantau seluruh Peta Urusan yang pernah disusun pada perangkat
                ini beserta progres penyelesaian langkahnya.
              </p>
            </div>
            <Link
              href="/app/buat"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[#1d4ed8] px-4 text-[14px] font-medium text-white hover:bg-[#1e40af]"
            >
              <Plus size={16} strokeWidth={1.5} />
              Buat Urusan Baru
            </Link>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[rgba(17,24,39,0.08)] pt-4 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-lg border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-1">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'proses', label: 'Dalam Proses' },
                { id: 'selesai', label: 'Selesai' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setFilterStatus(tab.id as 'semua' | 'proses' | 'selesai')
                  }
                  className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    filterStatus === tab.id
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4b5565] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                size={15}
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7487]"
              />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari riwayat urusan"
                className="h-9 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white pl-9 pr-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Daftar Riwayat */}
        <div className="space-y-3">
          {daftarTersaring.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <div className="mx-auto mb-4 w-full max-w-[220px] overflow-hidden rounded-2xl border border-slate-200/70 bg-[#f4f7fc]">
                <Image
                  src="/images/panduan-ceklis.jpg"
                  alt="Ilustrasi ceklis dokumen saat belum ada riwayat Peta Urusan"
                  width={800}
                  height={600}
                  className="block h-auto w-full object-cover"
                />
              </div>
              <p className="text-[15px] font-medium text-[#111827]">
                Belum ada riwayat yang cocok
              </p>
              <p className="mt-1 text-[13px] text-[#4b5565]">
                Ubah kata kunci pencarian atau buat Peta Urusan baru.
              </p>
            </div>
          ) : (
            daftarTersaring.map((item) => {
              const total = item.hasilPeta.langkah.length;
              const selesai = item.langkahSelesaiIds.length;
              const tuntas = total > 0 && selesai >= total;
              const persen =
                total > 0 ? Math.round((selesai / total) * 100) : 0;

              return (
                <div
                  key={item.id}
                  className="surface-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                          tuntas
                            ? 'bg-[#dcfce7] text-[#166534]'
                            : 'bg-[#fef3c7] text-[#92400e]'
                        }`}
                      >
                        {tuntas ? (
                          <CheckCircle2 size={12} strokeWidth={1.5} />
                        ) : (
                          <Clock size={12} strokeWidth={1.5} />
                        )}
                        {tuntas ? 'Selesai' : 'Dalam Proses'}
                      </span>
                      <span className="font-mono-tabular text-[12px] text-[#6b7487]">
                        {formatTanggalIndonesia(item.dibuatPada.slice(0, 10))}
                      </span>
                      <span className="font-mono-tabular text-[12px] text-[#1d4ed8]">
                        {selesai}/{total} langkah ({persen}%)
                      </span>
                    </div>

                    <h2 className="mt-2 text-[16px] font-medium text-[#111827]">
                      {item.judul}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-[13px] text-[#4b5565]">
                      {item.narasiTersamarkan}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleHapus(item.id)}
                      aria-label={`Hapus ${item.judul}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(17,24,39,0.1)] bg-white text-[#6b7487] hover:bg-[#fee2e2] hover:text-[#dc2626]"
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                    <Link
                      href={`/app/peta/${item.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 text-[13px] font-medium text-white hover:bg-[#1e40af]"
                    >
                      <span>Lihat Detail</span>
                      <ArrowRight size={14} strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AppShell>
  );
}
