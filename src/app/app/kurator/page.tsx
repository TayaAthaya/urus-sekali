'use client';

import React, { useEffect, useState } from 'react';
import { Code2, Flag, GitBranch, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SEMUA_PROSEDUR } from '@/data/kota-malang-kb';
import { PeristiwaId } from '@/lib/rule-engine/types';
import {
  LaporanTersimpan,
  muatLaporanPerubahan,
} from '@/lib/storage/rencana-store';
import { formatTanggalIndonesia } from '@/lib/utils/format';

export default function KuratorPage() {
  const [filterPeristiwa, setFilterPeristiwa] = useState<'semua' | PeristiwaId>(
    'semua'
  );
  const [laporan, setLaporan] = useState<LaporanTersimpan[]>([]);

  useEffect(() => {
    setLaporan(muatLaporanPerubahan());
  }, []);

  const prosedurTampil =
    filterPeristiwa === 'semua'
      ? SEMUA_PROSEDUR
      : SEMUA_PROSEDUR.filter((p) => p.peristiwa_id === filterPeristiwa);

  return (
    <AppShell pageTitle="Panel Transparansi & Kurator">
      <div className="space-y-6 animate-enter">
        <div className="surface-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded bg-[#eff4ff] px-2.5 py-1 text-[12px] font-medium text-[#1d4ed8]">
                <ShieldCheck size={14} strokeWidth={1.5} />
                Rule Engine Deterministik
              </span>
              <h1 className="mt-2 text-[22px] font-medium tracking-[-0.02em] text-[#111827]">
                Transparansi Aturan Aktivasi & Graf Ketergantungan
              </h1>
              <p className="mt-1 text-[14px] text-[#4b5565]">
                Inspeksi langsung seluruh prosedur terkurasi, JSON Rule DSL
                (`kondisi_aktivasi`), serta antrean laporan perubahan syarat dari
                warga.
              </p>
            </div>
            <div className="rounded-xl bg-[#f5f7fa] px-4 py-3 text-right">
              <p className="font-mono-tabular text-[22px] font-medium text-[#111827]">
                {SEMUA_PROSEDUR.length}
              </p>
              <p className="text-[12px] text-[#6b7487]">Prosedur terkurasi</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[rgba(17,24,39,0.08)] pt-4">
            {[
              { id: 'semua', label: 'Semua Peristiwa' },
              { id: 'kematian', label: 'Kematian' },
              { id: 'kelahiran', label: 'Kelahiran' },
              { id: 'pernikahan', label: 'Pernikahan' },
              { id: 'pindah', label: 'Pindah' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setFilterPeristiwa(tab.id as 'semua' | PeristiwaId)
                }
                className={`rounded-lg px-3 py-1.5 text-[13px] font-medium ${
                  filterPeristiwa === tab.id
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-[#f5f7fa] text-[#4b5565] hover:bg-[#eceff4]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Antrean Laporan Perubahan Warga */}
        <section className="surface-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Flag size={17} strokeWidth={1.5} className="text-[#1d4ed8]" />
            <h2 className="text-[16px] font-medium text-[#111827]">
              Antrean Laporan Perubahan Warga ({laporan.length})
            </h2>
          </div>

          {laporan.length === 0 ? (
            <p className="mt-3 text-[13px] text-[#4b5565]">
              Belum ada laporan perbedaan syarat yang dikirim dari perangkat ini.
              Gunakan tombol “Lapor Perbedaan Syarat” pada detail langkah untuk
              menguji alur moderasi kurator.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {laporan.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[14px] font-medium text-[#111827]">
                      {item.prosedurNama}
                    </span>
                    <span className="font-mono-tabular rounded bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#92400e]">
                      Status: {item.status} ·{' '}
                      {formatTanggalIndonesia(item.dibuatPada.slice(0, 10))}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[#4b5565]">
                    {item.deskripsiPerbedaan}
                  </p>
                  {item.sumberInformasi && (
                    <p className="mt-1 text-[12px] text-[#6b7487]">
                      Lokasi/Sumber: {item.sumberInformasi}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Tabel Inspeksi Prosedur & JSON Rule DSL */}
        <div className="space-y-3">
          {prosedurTampil.map((proc) => (
            <div key={proc.id} className="surface-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular rounded bg-[#eff4ff] px-2 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                      {proc.id}
                    </span>
                    <span className="rounded bg-[#eceff4] px-2 py-0.5 text-[11px] font-medium text-[#4b5565]">
                      {proc.peristiwa_id}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[16px] font-medium text-[#111827]">
                    {proc.nama}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#4b5565]">
                    {proc.instansi_nama} · Estimasi {proc.estimasi_hari} hari ·{' '}
                    {proc.biaya}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-[12px] text-[#6b7487]">
                  <GitBranch size={14} strokeWidth={1.5} />
                  <span>
                    {proc.syarat_dokumen.length} syarat →{' '}
                    {proc.hasil_dokumen.length} keluaran
                  </span>
                </div>
              </div>

              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                <div className="rounded-xl bg-[#f5f7fa] p-3.5">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-[#111827]">
                    <Code2 size={14} strokeWidth={1.5} />
                    JSON Rule DSL (kondisi_aktivasi)
                  </p>
                  <pre className="font-mono-tabular mt-2 overflow-x-auto text-[12px] text-[#4b5565]">
                    {JSON.stringify(proc.kondisi_aktivasi, null, 2)}
                  </pre>
                </div>

                <div className="rounded-xl bg-[#f5f7fa] p-3.5 text-[12px]">
                  <p className="font-medium text-[#111827]">
                    Relasi Dokumen Pembentuk Graf (DAG)
                  </p>
                  <p className="mt-1.5 text-[#4b5565]">
                    <strong className="text-[#111827]">Syarat:</strong>{' '}
                    {proc.syarat_dokumen.map((d) => d.id).join(', ')}
                  </p>
                  <p className="mt-1 text-[#4b5565]">
                    <strong className="text-[#111827]">Keluaran:</strong>{' '}
                    {proc.hasil_dokumen.map((d) => d.id).join(', ')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
