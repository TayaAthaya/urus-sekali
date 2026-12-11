import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';

export function PublicFooter() {
  return (
    <footer className="border-t border-[rgba(17,24,39,0.08)] bg-white no-print">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-[#4b5565]">
              Navigasi terstruktur administrasi publik berbasis peristiwa hidup
              untuk warga Kota Malang. Disusun dengan prinsip minimisasi data
              sesuai UU PDP dan merujuk pada regulasi resmi pemerintah.
            </p>
          </div>

          <div>
            <h3 className="text-[14px] font-medium text-[#111827]">
              Layanan Utama
            </h3>
            <ul className="mt-3 space-y-2 text-[14px] text-[#4b5565]">
              <li>
                <Link href="/app/buat" className="hover:text-[#1d4ed8]">
                  Buat Peta Urusan
                </Link>
              </li>
              <li>
                <Link href="/app/riwayat" className="hover:text-[#1d4ed8]">
                  Riwayat Urusan
                </Link>
              </li>
              <li>
                <Link href="/app/template" className="hover:text-[#1d4ed8]">
                  Template Surat Resmi
                </Link>
              </li>
              <li>
                <Link href="/app/lokasi" className="hover:text-[#1d4ed8]">
                  Direktori Kantor Malang
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[14px] font-medium text-[#111827]">
              Informasi & Rujukan
            </h3>
            <ul className="mt-3 space-y-2 text-[14px] text-[#4b5565]">
              <li>
                <Link href="/app/panduan" className="hover:text-[#1d4ed8]">
                  Panduan & FAQ
                </Link>
              </li>
              <li>
                <Link href="/app/kurator" className="hover:text-[#1d4ed8]">
                  Panel Transparansi Aturan
                </Link>
              </li>
              <li>
                <a
                  href="https://dispendukcapil.malangkota.go.id"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#1d4ed8]"
                >
                  Dispendukcapil Kota Malang
                </a>
              </li>
              <li>
                <a
                  href="https://peraturan.bpk.go.id"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#1d4ed8]"
                >
                  JDIH Peraturan BPK
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-[rgba(17,24,39,0.08)] pt-6 text-[13px] text-[#6b7487] sm:flex-row sm:items-center">
          <p>
            UrusSekali Kota Malang · Tidak meminta NIK, Nomor KK, maupun nama
            asli warga.
          </p>
          <p>Data rujukan terverifikasi Desember 2026</p>
        </div>
      </div>
    </footer>
  );
}
