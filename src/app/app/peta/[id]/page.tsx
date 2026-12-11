'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { PetaUrusanView } from '@/components/peta/PetaUrusanView';
import {
  RencanaTersimpan,
  muatRencanaById,
} from '@/lib/storage/rencana-store';

export default function DetailPetaPage() {
  const params = useParams<{ id: string }>();
  const [rencana, setRencana] = useState<RencanaTersimpan | null>(null);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    if (params?.id) {
      const found = muatRencanaById(params.id);
      setRencana(found ?? null);
    }
    setSiap(true);
  }, [params?.id]);

  return (
    <AppShell pageTitle="Peta Urusan Anda">
      {!siap ? (
        <div className="surface-card rounded-2xl p-6 text-[14px] text-[#4b5565]">
          Menyiapkan Peta Urusan...
        </div>
      ) : rencana ? (
        <PetaUrusanView rencanaAwal={rencana} />
      ) : (
        <div className="surface-card mx-auto max-w-xl rounded-2xl p-6 text-center">
          <h1 className="text-[20px] font-medium text-[#111827]">
            Peta Urusan Tidak Ditemukan
          </h1>
          <p className="mt-2 text-[14px] text-[#4b5565]">
            Rencana dengan ID tersebut tidak tersimpan di sesi peramban ini atau
            telah dihapus.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/app/buat"
              className="inline-flex h-10 items-center rounded-lg bg-[#1d4ed8] px-4 text-[14px] font-medium text-white"
            >
              Buat Peta Baru
            </Link>
            <Link
              href="/app/riwayat"
              className="inline-flex h-10 items-center rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 text-[14px] font-medium text-[#111827]"
            >
              Lihat Riwayat
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}
