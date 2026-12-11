'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { PetaUrusanView } from '@/components/peta/PetaUrusanView';
import {
  RencanaTersimpan,
  muatSemuaRencana,
} from '@/lib/storage/rencana-store';

export default function PetaAktifPage() {
  const [rencana, setRencana] = useState<RencanaTersimpan | null>(null);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    const daftar = muatSemuaRencana();
    setRencana(daftar[0] ?? null);
    setSiap(true);
  }, []);

  return (
    <AppShell pageTitle="Peta Urusan Aktif">
      {!siap ? (
        <div className="surface-card rounded-2xl p-6 text-[14px] text-[#4b5565]">
          Memuat Peta Urusan...
        </div>
      ) : rencana ? (
        <PetaUrusanView rencanaAwal={rencana} />
      ) : (
        <div className="surface-card mx-auto max-w-xl rounded-2xl p-6 text-center">
          <h1 className="text-[20px] font-medium text-[#111827]">
            Belum Ada Peta Urusan Aktif
          </h1>
          <p className="mt-2 text-[14px] text-[#4b5565]">
            Ceritakan situasi Anda terlebih dahulu untuk menyusun peta langkah
            dan checklist dokumen.
          </p>
          <Link
            href="/app/buat"
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#1d4ed8] px-5 text-[14px] font-medium text-white"
          >
            Buat Peta Urusan
          </Link>
        </div>
      )}
    </AppShell>
  );
}
