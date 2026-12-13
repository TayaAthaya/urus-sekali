'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  BookOpen,
  Compass,
  FileText,
  History,
  Home,
  MapPin,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import {
  DEFAULT_PREFERENSI,
  PreferensiPengguna,
  muatPreferensi,
  muatSemuaRencana,
} from '@/lib/storage/rencana-store';

interface AppShellProps {
  children: React.ReactNode;
  pageTitle?: string;
}

const MENU_UTAMA = [
  { href: '/app', label: 'Beranda', icon: Home },
  { href: '/app/buat', label: 'Buat Peta Urusan', icon: Compass },
  { href: '/app/riwayat', label: 'Riwayat Urusan', icon: History },
  { href: '/app/template', label: 'Template Surat', icon: FileText },
  { href: '/app/lokasi', label: 'Lokasi & Layanan', icon: MapPin },
  { href: '/app/panduan', label: 'Panduan & FAQ', icon: BookOpen },
];

const MENU_SISTEM = [
  { href: '/app/notifikasi', label: 'Notifikasi', icon: Bell },
  { href: '/app/pengaturan', label: 'Pengaturan', icon: Settings },
  { href: '/app/kurator', label: 'Panel Kurator', icon: ShieldCheck },
];

export function AppShell({ children, pageTitle }: AppShellProps) {
  const pathname = usePathname();
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);
  const [pref, setPref] = useState<PreferensiPengguna>(DEFAULT_PREFERENSI);
  const [jumlahTenggatAktif, setJumlahTenggatAktif] = useState(0);

  useEffect(() => {
    setPref(muatPreferensi());
    const daftar = muatSemuaRencana();
    const aktif = daftar.reduce((acc, r) => {
      const belum = r.hasilPeta.langkah.filter(
        (l) => !r.langkahSelesaiIds.includes(l.prosedur.id)
      ).length;
      return acc + (belum > 0 ? 1 : 0);
    }, 0);
    setJumlahTenggatAktif(aktif);
  }, [pathname]);

  const isNavAktif = (href: string) => {
    if (href === '/app') return pathname === '/app';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderSidebarLinks = (tutupSetelahKlik: boolean) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex h-10 items-center justify-between px-2">
          <Link
            href="/"
            onClick={() => tutupSetelahKlik && setSidebarTerbuka(false)}
          >
            <Logo />
          </Link>
          {tutupSetelahKlik && (
            <button
              type="button"
              onClick={() => setSidebarTerbuka(false)}
              aria-label="Tutup panel menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4b5565] hover:bg-[#eceff4]"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="mt-6">
          <p className="px-2 pb-2 text-[12px] font-medium text-[#6b7487]">
            Navigasi utama
          </p>
          <nav className="space-y-1" aria-label="Menu aplikasi">
            {MENU_UTAMA.map((item) => {
              const Icon = item.icon;
              const aktif = isNavAktif(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => tutupSetelahKlik && setSidebarTerbuka(false)}
                  className={`flex h-9 items-center gap-2.5 rounded-xl px-3 text-[14px] font-medium transition-colors duration-150 ${
                    aktif
                      ? 'bg-[#eff4ff] text-[#1d4ed8]'
                      : 'text-[#4b5565] hover:bg-[#f4f7fc] hover:text-[#111827]'
                  }`}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                    <Icon size={17} strokeWidth={1.5} />
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6">
          <p className="px-2 pb-2 text-[12px] font-medium text-[#6b7487]">
            Pengelolaan & Kurasi
          </p>
          <nav className="space-y-1" aria-label="Menu pengelolaan">
            {MENU_SISTEM.map((item) => {
              const Icon = item.icon;
              const aktif = isNavAktif(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => tutupSetelahKlik && setSidebarTerbuka(false)}
                  className={`flex h-9 items-center justify-between rounded-xl px-3 text-[14px] font-medium transition-colors duration-150 ${
                    aktif
                      ? 'bg-[#eff4ff] text-[#1d4ed8]'
                      : 'text-[#4b5565] hover:bg-[#f4f7fc] hover:text-[#111827]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                      <Icon size={17} strokeWidth={1.5} />
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.href === '/app/notifikasi' && jumlahTenggatAktif > 0 && (
                    <span className="font-mono-tabular rounded-full bg-[#eef2f8] px-2 py-0.5 text-[11px] text-[#111827]">
                      {jumlahTenggatAktif}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/70 bg-[#f4f7fc] p-4">
        <p className="text-[13px] font-medium text-[#111827]">
          Prinsip Privasi UU PDP
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-[#4b5565]">
          Sesi Anda berjalan anonim tanpa penyimpanan NIK atau nomor KK.
        </p>
        <Link
          href="/app/panduan"
          onClick={() => tutupSetelahKlik && setSidebarTerbuka(false)}
          className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-xl border border-slate-200/80 bg-white text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#eef2f8]"
        >
          Pusat Bantuan
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f7fc] print:block print:min-h-0 print:bg-white">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/70 bg-white lg:block no-print">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderSidebarLinks(false)}
        </div>
      </aside>

      {/* Drawer mobile */}
      {sidebarTerbuka && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-[#111827]/30 backdrop-blur-[1px]"
            onClick={() => setSidebarTerbuka(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] bg-white shadow-xl">
            {renderSidebarLinks(true)}
          </aside>
        </div>
      )}

      {/* Kolom konten utama */}
      <div className="flex min-w-0 flex-1 flex-col print:block">
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-slate-200/70 bg-white px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarTerbuka(true)}
              aria-label="Buka menu navigasi"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 bg-white text-[#111827] lg:hidden"
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-medium text-[#111827]">
                {pageTitle ?? 'Ruang Kerja Kota Malang'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/app/notifikasi"
              aria-label="Lihat pengingat tenggat"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 bg-white text-[#4b5565] transition-colors duration-150 hover:bg-[#f4f7fc] hover:text-[#111827]"
            >
              <Bell size={17} strokeWidth={1.5} />
              {jumlahTenggatAktif > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#1d4ed8]" />
              )}
            </Link>

            <Link
              href="/app/pengaturan"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/70 bg-[#f4f7fc] px-3 text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#eef2f8]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1d4ed8] text-[11px] font-medium text-white">
                {pref.namaSapaan.slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden sm:inline">{pref.namaSapaan}</span>
              <span className="hidden text-[#6b7487] md:inline">
                · {pref.kecamatanDefault}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 overflow-x-clip p-5 sm:p-8 lg:p-10 print:max-w-none print:overflow-visible print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
