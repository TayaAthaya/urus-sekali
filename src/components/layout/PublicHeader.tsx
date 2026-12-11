'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/app/buat', label: 'Buat Peta Urusan' },
  { href: '/app/lokasi', label: 'Lokasi Layanan' },
  { href: '/app/template', label: 'Template Surat' },
  { href: '/app/panduan', label: 'Panduan & FAQ' },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(17,24,39,0.08)] bg-[#ffffff]/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
        >
          <Logo />
        </Link>

        {/* Navigasi desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const aktif = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-[14px] font-medium transition-colors duration-150 ${
                  aktif
                    ? 'bg-[#eceff4] text-[#111827]'
                    : 'text-[#4b5565] hover:bg-[#f5f7fa] hover:text-[#111827]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link
            href="/app"
            className="whitespace-nowrap rounded-lg px-3 py-2 text-[14px] font-medium text-[#4b5565] transition-colors duration-150 hover:text-[#111827]"
          >
            Ruang Kerja
          </Link>
          <Link
            href="/app/buat"
            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1e40af] active:scale-[0.98]"
          >
            Mulai Sekarang
          </Link>
        </div>

        {/* Tombol menu mobile */}
        <button
          type="button"
          onClick={() => setMenuTerbuka((v) => !v)}
          aria-expanded={menuTerbuka}
          aria-label={menuTerbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(17,24,39,0.08)] bg-white text-[#111827] lg:hidden"
        >
          {menuTerbuka ? (
            <X size={18} strokeWidth={1.5} />
          ) : (
            <Menu size={18} strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Menu drawer mobile */}
      {menuTerbuka && (
        <div className="border-t border-[rgba(17,24,39,0.08)] bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
            {NAV_LINKS.map((item) => {
              const aktif = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuTerbuka(false)}
                  className={`rounded-lg px-3 py-2.5 text-[14px] font-medium ${
                    aktif
                      ? 'bg-[#eff4ff] text-[#1d4ed8]'
                      : 'text-[#4b5565] hover:bg-[#f5f7fa]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[rgba(17,24,39,0.08)] pt-4">
            <Link
              href="/app"
              onClick={() => setMenuTerbuka(false)}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-4 text-[14px] font-medium text-[#111827]"
            >
              Masuk Ruang Kerja
            </Link>
            <Link
              href="/app/buat"
              onClick={() => setMenuTerbuka(false)}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#1d4ed8] px-4 text-[14px] font-medium text-white"
            >
              Mulai Sekarang
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
