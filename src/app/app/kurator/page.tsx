'use client';

import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Code2,
  FileCheck2,
  Flag,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SEMUA_PROSEDUR } from '@/data/kota-malang-kb';
import { PeristiwaId } from '@/lib/rule-engine/types';
import {
  LaporanTersimpan,
  muatLaporanPerubahan,
} from '@/lib/storage/rencana-store';
import { formatTanggalIndonesia } from '@/lib/utils/format';

const LABEL_PERISTIWA: Record<PeristiwaId, string> = {
  kematian: 'Kematian',
  kelahiran: 'Kelahiran',
  pernikahan: 'Pernikahan',
  pindah: 'Pindah',
};

export default function KuratorPage() {
  const [tabAktif, setTabAktif] = useState<'aturan' | 'laporan'>('aturan');
  const [filterPeristiwa, setFilterPeristiwa] = useState<'semua' | PeristiwaId>(
    'semua'
  );
  const [terbukaId, setTerbukaId] = useState<string | null>(null);
  const [tampilTeknisId, setTampilTeknisId] = useState<string | null>(null);
  const [laporan, setLaporan] = useState<LaporanTersimpan[]>([]);

  useEffect(() => {
    setLaporan(muatLaporanPerubahan());
  }, []);

  const prosedurTampil =
    filterPeristiwa === 'semua'
      ? SEMUA_PROSEDUR
      : SEMUA_PROSEDUR.filter((p) => p.peristiwa_id === filterPeristiwa);

  const toggleDetail = (id: string) => {
    setTerbukaId((prev) => (prev === id ? null : id));
  };

  return (
    <AppShell pageTitle="Panel Kurator">
      <div className="space-y-5 animate-enter">
        {/* Ringkasan & Navigasi Tab */}
        <div className="surface-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded bg-[#eff4ff] px-2.5 py-1 text-[12px] font-medium text-[#1d4ed8]">
                <ShieldCheck size={14} strokeWidth={1.5} />
                Transparansi Aturan Layanan
              </span>
              <h1 className="mt-2.5 text-[22px] font-medium tracking-[-0.02em] text-[#111827]">
                Daftar Prosedur &amp; Laporan Warga
              </h1>
              <p className="mt-1 text-[14px] leading-relaxed text-[#4b5565]">
                Halaman ini menampilkan daftar aturan resmi yang dipakai aplikasi
                untuk menyusun langkah urusan Anda, serta catatan laporan dari
                warga bila ada syarat di kantor layanan yang berubah.
              </p>
            </div>

            <div className="flex shrink-0 gap-3">
              <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] px-4 py-2.5 text-right">
                <p className="font-mono-tabular text-[20px] font-medium text-[#111827]">
                  {SEMUA_PROSEDUR.length}
                </p>
                <p className="text-[12px] text-[#6b7487]">Aturan layanan</p>
              </div>
              <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] px-4 py-2.5 text-right">
                <p className="font-mono-tabular text-[20px] font-medium text-[#111827]">
                  {laporan.length}
                </p>
                <p className="text-[12px] text-[#6b7487]">Laporan warga</p>
              </div>
            </div>
          </div>

          {/* Tab Utama */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-[rgba(17,24,39,0.08)] pt-4">
            <button
              type="button"
              onClick={() => setTabAktif('aturan')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                tabAktif === 'aturan'
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-[#f5f7fa] text-[#4b5565] hover:bg-[#eceff4] hover:text-[#111827]'
              }`}
            >
              <FileCheck2 size={15} strokeWidth={1.5} />
              Daftar Aturan ({SEMUA_PROSEDUR.length})
            </button>
            <button
              type="button"
              onClick={() => setTabAktif('laporan')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                tabAktif === 'laporan'
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-[#f5f7fa] text-[#4b5565] hover:bg-[#eceff4] hover:text-[#111827]'
              }`}
            >
              <Flag size={15} strokeWidth={1.5} />
              Laporan Warga ({laporan.length})
            </button>
          </div>
        </div>

        {/* Konten Tab 1: Daftar Aturan */}
        {tabAktif === 'aturan' && (
          <div className="space-y-4">
            {/* Filter Peristiwa */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'kematian', label: 'Kematian' },
                  { id: 'kelahiran', label: 'Kelahiran' },
                  { id: 'pernikahan', label: 'Pernikahan' },
                  { id: 'pindah', label: 'Pindah' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setFilterPeristiwa(item.id);
                    setTerbukaId(null);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    filterPeristiwa === item.id
                      ? 'bg-[#111827] text-white'
                      : 'border border-[rgba(17,24,39,0.08)] bg-white text-[#4b5565] hover:bg-[#eceff4]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Daftar Prosedur Ringkas */}
            <div className="surface-card divide-y divide-[rgba(17,24,39,0.08)] overflow-hidden rounded-2xl">
              {prosedurTampil.map((proc) => {
                const terbuka = terbukaId === proc.id;
                const tampilTeknis = tampilTeknisId === proc.id;

                return (
                  <div key={proc.id} className="bg-white">
                    <button
                      type="button"
                      onClick={() => toggleDetail(proc.id)}
                      aria-expanded={terbuka}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-[#f5f7fa]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[#eff4ff] px-2 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                            {LABEL_PERISTIWA[proc.peristiwa_id]}
                          </span>
                          <span className="text-[12px] text-[#6b7487]">
                            {proc.instansi_nama}
                          </span>
                        </div>
                        <h2 className="mt-1.5 text-[15px] font-medium text-[#111827]">
                          {proc.nama}
                        </h2>
                        <p className="mt-0.5 text-[12px] text-[#6b7487]">
                          Estimasi {proc.estimasi_hari} hari · {proc.biaya} ·{' '}
                          {proc.syarat_dokumen.length} syarat dokumen
                        </p>
                      </div>

                      <span className="shrink-0 text-[#6b7487]">
                        {terbuka ? (
                          <ChevronDown size={18} strokeWidth={1.5} />
                        ) : (
                          <ChevronRight size={18} strokeWidth={1.5} />
                        )}
                      </span>
                    </button>

                    {terbuka && (
                      <div className="border-t border-[rgba(17,24,39,0.06)] bg-[#f5f7fa] px-5 py-4 text-[13px]">
                        <p className="leading-relaxed text-[#4b5565]">
                          {proc.ringkasan}
                        </p>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-3.5">
                            <p className="text-[12px] font-medium text-[#111827]">
                              Dokumen Syarat
                            </p>
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#4b5565]">
                              {proc.syarat_dokumen.map((d) => (
                                <li key={d.id}>{d.nama}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-3.5">
                            <p className="text-[12px] font-medium text-[#111827]">
                              Dokumen yang Didapat
                            </p>
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#4b5565]">
                              {proc.hasil_dokumen.map((d) => (
                                <li key={d.id}>{d.nama}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {proc.sumber_resmi && proc.sumber_resmi.length > 0 && (
                          <p className="mt-3 text-[12px] text-[#6b7487]">
                            Dasar rujukan:{' '}
                            {proc.sumber_resmi.map((s) => s.judul).join('; ')}
                          </p>
                        )}

                        <div className="mt-3 border-t border-[rgba(17,24,39,0.08)] pt-3">
                          <button
                            type="button"
                            onClick={() =>
                              setTampilTeknisId((prev) =>
                                prev === proc.id ? null : proc.id
                              )
                            }
                            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#4b5565] hover:text-[#111827]"
                          >
                            <Code2 size={13} strokeWidth={1.5} />
                            {tampilTeknis
                              ? 'Sembunyikan aturan teknis (pengembang)'
                              : 'Lihat aturan teknis (pengembang)'}
                          </button>

                          {tampilTeknis && (
                            <pre className="font-mono-tabular mt-2 overflow-x-auto rounded-lg border border-[rgba(17,24,39,0.08)] bg-white p-3 text-[11px] text-[#4b5565]">
                              {JSON.stringify(
                                {
                                  id: proc.id,
                                  kondisi_aktivasi: proc.kondisi_aktivasi,
                                },
                                null,
                                2
                              )}
                            </pre>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Konten Tab 2: Laporan Warga */}
        {tabAktif === 'laporan' && (
          <section className="surface-card rounded-2xl p-5 sm:p-6">
            {laporan.length === 0 ? (
              <div className="py-6 text-center">
                <Flag
                  size={22}
                  strokeWidth={1.5}
                  className="mx-auto text-[#6b7487]"
                />
                <p className="mt-2.5 text-[14px] font-medium text-[#111827]">
                  Belum ada laporan perbedaan syarat
                </p>
                <p className="mx-auto mt-1 max-w-md text-[13px] text-[#4b5565]">
                  Jika di kantor layanan ada perubahan syarat atau biaya, Anda
                  bisa mengirimkannya lewat tombol &ldquo;Lapor Perbedaan
                  Syarat&rdquo; pada halaman detail langkah Peta Urusan.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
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
        )}
      </div>
    </AppShell>
  );
}
