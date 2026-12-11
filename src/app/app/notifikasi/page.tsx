'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  RencanaTersimpan,
  muatSemuaRencana,
} from '@/lib/storage/rencana-store';
import {
  formatSisaHariLabel,
  formatTanggalIndonesia,
  hitungSisaHari,
} from '@/lib/utils/format';

interface ItemNotifikasi {
  id: string;
  jenis: 'tenggat' | 'sistem';
  judul: string;
  deskripsi: string;
  tanggal: string;
  href?: string;
}

export default function NotifikasiPage() {
  const [daftarRencana, setDaftarRencana] = useState<RencanaTersimpan[]>([]);
  const [filterJenis, setFilterJenis] = useState<'semua' | 'tenggat' | 'sistem'>(
    'semua'
  );

  useEffect(() => {
    setDaftarRencana(muatSemuaRencana());
  }, []);

  const notifikasiList = useMemo(() => {
    const items: ItemNotifikasi[] = [];

    for (const r of daftarRencana) {
      for (const l of r.hasilPeta.langkah) {
        if (r.langkahSelesaiIds.includes(l.prosedur.id)) continue;
        if (!l.tenggat_kalender) continue;
        const sisa = hitungSisaHari(l.tenggat_kalender);
        items.push({
          id: `notif-${r.id}-${l.prosedur.id}`,
          jenis: 'tenggat',
          judul: `Pengingat Tenggat: ${l.prosedur.nama}`,
          deskripsi: `${r.judul} — Batas pelaporan ${formatTanggalIndonesia(
            l.tenggat_kalender
          )} (${formatSisaHariLabel(sisa)}).`,
          tanggal: l.tenggat_kalender,
          href: `/app/peta/${r.id}`,
        });
      }
    }

    items.push(
      {
        id: 'sys-malang-siapel',
        jenis: 'sistem',
        judul: 'Pembaruan Data Layanan Kota Malang',
        deskripsi:
          'Rujukan jam layanan Mal Pelayanan Publik (MPP) Merdeka dan portal daring SIAPEL Dispendukcapil telah diperbarui untuk Desember 2026.',
        tanggal: '2026-12-05',
        href: '/app/lokasi',
      },
      {
        id: 'sys-pma-2024',
        jenis: 'sistem',
        judul: 'Integrasi PMA No. 30 Tahun 2024 tentang Pencatatan Pernikahan',
        deskripsi:
          'Aturan pendaftaran kehendak nikah SIMKAH dan rekomendasi numpang nikah KUA telah disesuaikan dengan regulasi terbaru.',
        tanggal: '2026-12-01',
        href: '/app/panduan',
      }
    );

    return items.filter((it) =>
      filterJenis === 'semua' ? true : it.jenis === filterJenis
    );
  }, [daftarRencana, filterJenis]);

  return (
    <AppShell pageTitle="Notifikasi & Pengingat">
      <div className="mx-auto max-w-4xl space-y-6 animate-enter">
        <div className="surface-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#111827]">
                Notifikasi & Pengingat Tenggat
              </h1>
              <p className="mt-1 text-[14px] text-[#4b5565]">
                Pengingat tenggat kalender dihitung otomatis dari Peta Urusan
                aktif di perangkat Anda.
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-1">
              {[
                { id: 'semua', label: 'Semua' },
                { id: 'tenggat', label: 'Pengingat Tenggat' },
                { id: 'sistem', label: 'Informasi Regulasi' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setFilterJenis(t.id as 'semua' | 'tenggat' | 'sistem')
                  }
                  className={`rounded-md px-3 py-1.5 text-[13px] font-medium ${
                    filterJenis === t.id
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4b5565]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {notifikasiList.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <Bell
                size={24}
                strokeWidth={1.5}
                className="mx-auto text-[#6b7487]"
              />
              <p className="mt-3 text-[15px] font-medium text-[#111827]">
                Tidak ada notifikasi pada kategori ini
              </p>
            </div>
          ) : (
            notifikasiList.map((n) => (
              <div
                key={n.id}
                className="surface-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      n.jenis === 'tenggat'
                        ? 'bg-[#fef3c7] text-[#b45309]'
                        : 'bg-[#eff4ff] text-[#1d4ed8]'
                    }`}
                  >
                    {n.jenis === 'tenggat' ? (
                      <Clock size={17} strokeWidth={1.5} />
                    ) : (
                      <Info size={17} strokeWidth={1.5} />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[15px] font-medium text-[#111827]">
                        {n.judul}
                      </h2>
                      <span className="font-mono-tabular text-[12px] text-[#6b7487]">
                        {formatTanggalIndonesia(n.tanggal)}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#4b5565]">
                      {n.deskripsi}
                    </p>
                  </div>
                </div>

                {n.href && (
                  <Link
                    href={n.href}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[12px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
                  >
                    <span>Buka</span>
                    <ArrowRight size={13} strokeWidth={1.5} />
                  </Link>
                )}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#6b7487]">
          <CheckCircle2
            size={15}
            strokeWidth={1.5}
            className="text-[#16a34a]"
          />
          <span>
            Pengingat tenggat otomatis diperbarui setiap kali Anda menandai
            langkah selesai.
          </span>
        </div>
      </div>
    </AppShell>
  );
}
