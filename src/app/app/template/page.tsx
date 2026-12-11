'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Check,
  Copy,
  Download,
  FileText,
  Printer,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DokumenSuratResmi } from '@/components/template/DokumenSuratResmi';
import { TEMPLATE_SURAT_LIST, TemplateSurat } from '@/data/templates-surat';
import { buatPdfSuratResmi } from '@/lib/utils/pdf-surat';

const KATEGORI_TABS = [
  'Semua',
  'Kependudukan',
  'Kematian',
  'Kelahiran',
  'Pindah',
] as const;

function TemplateSuratContent() {
  const searchParams = useSearchParams();
  const [kategori, setKategori] =
    useState<(typeof KATEGORI_TABS)[number]>('Semua');
  const [cari, setCari] = useState('');
  const [selectedId, setSelectedId] = useState<string>(TEMPLATE_SURAT_LIST[0].id);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [tersalin, setTersalin] = useState(false);

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam && TEMPLATE_SURAT_LIST.some((t) => t.id === idParam)) {
      setSelectedId(idParam);
    }
  }, [searchParams]);

  const daftarTersaring = useMemo(() => {
    return TEMPLATE_SURAT_LIST.filter((t) => {
      if (kategori !== 'Semua' && t.kategori !== kategori) return false;
      if (cari.trim()) {
        const q = cari.toLowerCase();
        return (
          t.judul.toLowerCase().includes(q) ||
          t.ringkasan.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [kategori, cari]);

  const templateAktif: TemplateSurat =
    TEMPLATE_SURAT_LIST.find((t) => t.id === selectedId) ??
    TEMPLATE_SURAT_LIST[0];

  const hasilTeks = templateAktif.renderIsi(formValues);

  const handleSalin = async () => {
    try {
      await navigator.clipboard.writeText(hasilTeks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 1800);
    } catch {
      // Abaikan jika clipboard dibatasi
    }
  };

  const handleDownloadPdf = () => {
    const pdfBytes = buatPdfSuratResmi(templateAktif.id, formValues, hasilTeks);
    const buffer = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${templateAktif.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Header Pencarian & Filter */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 no-print">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#111827]">
              Template Surat Resmi
            </h1>
            <p className="mt-1 text-[14px] text-[#4b5565]">
              Lengkapi draf surat di peramban Anda secara lokal. Data isian
              tidak pernah dikirim atau disimpan di server.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#f0fdf4] px-3 py-1.5 text-[12px] font-medium text-[#166534]">
            <ShieldCheck size={14} strokeWidth={1.5} />
            Diproses lokal di perangkat
          </span>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[rgba(17,24,39,0.08)] pt-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-1.5">
            {KATEGORI_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setKategori(tab)}
                className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  kategori === tab
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-[#f5f7fa] text-[#4b5565] hover:bg-[#eceff4] hover:text-[#111827]'
                }`}
              >
                {tab}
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
              placeholder="Cari template surat"
              className="h-9 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white pl-9 pr-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Layout Split: Daftar Template + Pratinjau Isi */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daftar Kartu Template */}
        <div className="space-y-3 lg:col-span-5 no-print">
          {daftarTersaring.map((tpl) => {
            const aktif = tpl.id === templateAktif.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setSelectedId(tpl.id);
                  setFormValues({});
                }}
                className={`surface-card flex w-full items-start gap-3.5 rounded-2xl p-4 text-left transition-colors duration-150 ${
                  aktif
                    ? 'border-[#1d4ed8] bg-[#eff4ff]/50'
                    : 'hover:bg-white'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    aktif
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-[#eff4ff] text-[#1d4ed8]'
                  }`}
                >
                  <FileText size={17} strokeWidth={1.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#eceff4] px-2 py-0.5 text-[11px] font-medium text-[#4b5565]">
                      {tpl.kategori}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-[15px] font-medium text-[#111827]">
                    {tpl.judul}
                  </h2>
                  <p className="mt-1 text-[13px] text-[#4b5565]">
                    {tpl.ringkasan}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Editor & Pratinjau Surat */}
        <div className="space-y-4 lg:col-span-7">
          <div className="surface-card rounded-2xl p-5 sm:p-6 no-print">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(17,24,39,0.08)] pb-4">
              <div>
                <h2 className="text-[18px] font-medium text-[#111827]">
                  {templateAktif.judul}
                </h2>
                <p className="mt-0.5 text-[12px] text-[#6b7487]">
                  Dasar: {templateAktif.dasar_hukum}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSalin}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[12px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
                >
                  {tersalin ? (
                    <Check size={14} strokeWidth={1.5} className="text-[#16a34a]" />
                  ) : (
                    <Copy size={14} strokeWidth={1.5} />
                  )}
                  {tersalin ? 'Tersalin' : 'Salin Teks'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[12px] font-medium text-[#111827] hover:bg-[#f5f7fa]"
                >
                  <Download size={14} strokeWidth={1.5} />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-3 text-[12px] font-medium text-white hover:bg-[#1e40af]"
                >
                  <Printer size={14} strokeWidth={1.5} />
                  Cetak
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {templateAktif.fields.map((field) => (
                <div key={field.key}>
                  <label className="text-[12px] font-medium text-[#111827]">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={formValues[field.key] ?? ''}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    placeholder={field.placeholder}
                    className="mt-1 h-9 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#f5f7fa] px-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Kertas Pratinjau Cetak */}
          <div className="surface-card kertas-surat-cetak rounded-2xl bg-white p-6 sm:p-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(17,24,39,0.08)] pb-3 no-print">
              <p className="text-[12px] font-medium text-[#6b7487]">
                Pratinjau Dokumen Siap Cetak (Format A4)
              </p>
              <span className="rounded bg-[#f5f7fa] px-2 py-0.5 text-[11px] font-medium text-[#4b5565]">
                Times New Roman · 12pt · Spasi 1,5
              </span>
            </div>
            <div className="mx-auto max-w-[210mm] rounded-sm border border-[rgba(17,24,39,0.1)] bg-white px-7 py-9 shadow-[0_1px_3px_rgba(17,24,39,0.05)] sm:px-12 sm:py-12 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
              <DokumenSuratResmi
                templateId={templateAktif.id}
                values={formValues}
                fallbackText={hasilTeks}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TemplatePage() {
  return (
    <AppShell pageTitle="Template Surat Resmi">
      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-6 text-[14px] text-[#4b5565]">
            Memuat daftar template surat...
          </div>
        }
      >
        <TemplateSuratContent />
      </Suspense>
    </AppShell>
  );
}
