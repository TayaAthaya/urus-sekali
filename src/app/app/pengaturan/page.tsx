'use client';

import React, { useEffect, useState } from 'react';
import { Check, ShieldCheck, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { KECAMATAN_MALANG } from '@/data/kota-malang-kb';
import {
  DEFAULT_PREFERENSI,
  PreferensiPengguna,
  muatPreferensi,
  simpanDaftarRencana,
  simpanPreferensi,
} from '@/lib/storage/rencana-store';

export default function PengaturanPage() {
  const [pref, setPref] = useState<PreferensiPengguna>(DEFAULT_PREFERENSI);
  const [tersimpan, setTersimpan] = useState(false);
  const [resetBerhasil, setResetBerhasil] = useState(false);

  useEffect(() => {
    setPref(muatPreferensi());
  }, []);

  const handleSimpan = (e: React.FormEvent) => {
    e.preventDefault();
    simpanPreferensi(pref);
    setTersimpan(true);
    setTimeout(() => setTersimpan(false), 2000);
  };

  const handleHapusSemuaSesi = () => {
    simpanDaftarRencana([]);
    setResetBerhasil(true);
    setTimeout(() => setResetBerhasil(false), 2500);
  };

  return (
    <AppShell pageTitle="Pengaturan & Privasi">
      <div className="mx-auto max-w-3xl space-y-6 animate-enter">
        <form
          onSubmit={handleSimpan}
          className="surface-card space-y-6 rounded-2xl p-5 sm:p-6"
        >
          <div className="border-b border-[rgba(17,24,39,0.08)] pb-4">
            <h1 className="text-[22px] font-medium tracking-[-0.02em] text-[#111827]">
              Pengaturan Preferensi
            </h1>
            <p className="mt-1 text-[14px] text-[#4b5565]">
              Atur nama sapaan lokal, kecamatan bawaan di Kota Malang, dan
              preferensi pengingat tenggat.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="nama-sapaan"
                className="text-[13px] font-medium text-[#111827]"
              >
                Nama Sapaan / Alias (Non-PII)
              </label>
              <input
                id="nama-sapaan"
                type="text"
                maxLength={40}
                value={pref.namaSapaan}
                onChange={(e) =>
                  setPref((p) => ({ ...p, namaSapaan: e.target.value }))
                }
                placeholder="Misal: Warga Malang"
                className="mt-1.5 h-10 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#f5f7fa] px-3 text-[14px] text-[#111827] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="kecamatan-default"
                className="text-[13px] font-medium text-[#111827]"
              >
                Kecamatan Bawaan Kota Malang
              </label>
              <select
                id="kecamatan-default"
                value={pref.kecamatanDefault}
                onChange={(e) =>
                  setPref((p) => ({ ...p, kecamatanDefault: e.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#f5f7fa] px-3 text-[14px] text-[#111827] focus:border-[#1d4ed8] focus:bg-white focus:outline-none"
              >
                {KECAMATAN_MALANG.map((k) => (
                  <option key={k} value={k}>
                    Kecamatan {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3 border-t border-[rgba(17,24,39,0.08)] pt-5">
            <h2 className="text-[15px] font-medium text-[#111827]">
              Preferensi Notifikasi
            </h2>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-4">
              <div>
                <p className="text-[14px] font-medium text-[#111827]">
                  Pengingat Tenggat Pelaporan
                </p>
                <p className="text-[12px] text-[#4b5565]">
                  Tampilkan hitungan mundur batas waktu resmi di panel
                  Notifikasi.
                </p>
              </div>
              <input
                type="checkbox"
                checked={pref.pengingatTenggat}
                onChange={(e) =>
                  setPref((p) => ({
                    ...p,
                    pengingatTenggat: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#1d4ed8]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-4">
              <div>
                <p className="text-[14px] font-medium text-[#111827]">
                  Informasi Pembaruan Regulasi
                </p>
                <p className="text-[12px] text-[#4b5565]">
                  Tampilkan catatan kurasi apabila terdapat pembaruan SOP Kota
                  Malang.
                </p>
              </div>
              <input
                type="checkbox"
                checked={pref.pembaruanRegulasi}
                onChange={(e) =>
                  setPref((p) => ({
                    ...p,
                    pembaruanRegulasi: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#1d4ed8]"
              />
            </label>
          </div>

          <div className="flex items-center justify-between border-t border-[rgba(17,24,39,0.08)] pt-4">
            {tersimpan ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#166534]">
                <Check size={15} strokeWidth={2} />
                Preferensi berhasil disimpan
              </span>
            ) : (
              <span className="text-[12px] text-[#6b7487]">
                Disimpan secara lokal di peramban Anda
              </span>
            )}
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-lg bg-[#1d4ed8] px-5 text-[14px] font-medium text-white hover:bg-[#1e40af]"
            >
              Simpan Pengaturan
            </button>
          </div>
        </form>

        {/* Privasi & Hapus Sesi */}
        <section className="surface-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={20}
              strokeWidth={1.5}
              className="mt-0.5 shrink-0 text-[#16a34a]"
            />
            <div className="flex-1">
              <h2 className="text-[16px] font-medium text-[#111827]">
                Minimisasi Data (UU Pelindungan Data Pribadi)
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#4b5565]">
                UrusSekali tidak menyimpan NIK, Nomor KK, maupun nama lengkap
                Anda di database. Seluruh progres checklist tersimpan secara
                anonim di penyimpanan lokal peramban atau melalui token akses
                acak 256-bit.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleHapusSemuaSesi}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 text-[13px] font-medium text-[#dc2626] hover:bg-[#fee2e2]"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                  Kosongkan Riwayat Sesi Lokal
                </button>
                {resetBerhasil && (
                  <span className="text-[13px] font-medium text-[#166534]">
                    Riwayat sesi lokal telah dikosongkan.
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
