---
trigger: always_on
description: Aturan vibe coding, peta folder, batasan teknis, privasi PII, konsistensi UI, dan alur kerja persetujuan untuk repositori UrusSekali.
---

# Aturan Pengembangan UrusSekali

Aturan ini wajib dipatuhi pada setiap sesi pengembangan di repositori **UrusSekali** (Next.js 16.5.1 App Router, React 19, TypeScript strict, Tailwind CSS v4, Leaflet, Zod v4, Vitest, Supabase PostgreSQL + pgvector).

---

## 1. Peta Folder & Konvensi Kode Saat Ini

Gunakan struktur yang sudah ada. Jangan membuat folder arsitektur baru di luar pola berikut kecuali diminta secara eksplisit.

```text
.
├── next.config.ts                       # Konfigurasi Next.js (images.unoptimized: true)
├── package.json                         # Dependensi & script: dev, build, start, typecheck, test
├── tsconfig.json                        # TypeScript strict, path alias @/* -> ./src/*
├── vitest.config.mjs                    # Test runner (environment: node, include: src/**/*.test.ts)
├── supabase/
│   ├── migrations/001_init_urussekali.sql  # Skema PostgreSQL + pgvector + RLS (tanpa PII)
│   └── seed.sql                         # Data awal Kota Malang
└── src/
    ├── app/
    │   ├── layout.tsx                   # RootLayout (lang="id", Plus Jakarta Sans & JetBrains Mono)
    │   ├── globals.css                  # Design tokens CSS variables, .surface-card, @media print
    │   ├── page.tsx                     # Landing page publik
    │   ├── api/
    │   │   ├── analyze-story/route.ts   # POST ekstraksi fakta narasi (PII masking + Zod + fallback parser)
    │   │   ├── step-chat/route.ts       # POST tanya-jawab per langkah berbasis data terkurasi
    │   │   └── laporan-perubahan/route.ts # POST laporan perubahan regulasi dari warga (PII masking)
    │   └── app/                         # Area aplikasi utama (dibungkus AppShell)
    │       ├── page.tsx                 # Beranda aplikasi (/app)
    │       ├── buat/page.tsx            # Buat Peta Urusan (/app/buat)
    │       ├── peta/page.tsx            # Daftar/ringkasan Peta Urusan (/app/peta)
    │       ├── peta/[id]/page.tsx       # Detail Peta Urusan (/app/peta/[id])
    │       ├── riwayat/page.tsx         # Riwayat Urusan (/app/riwayat)
    │       ├── template/page.tsx        # Template Surat (/app/template)
    │       ├── lokasi/page.tsx          # Lokasi & Layanan Kota Malang (/app/lokasi)
    │       ├── panduan/page.tsx         # Panduan & FAQ (/app/panduan)
    │       ├── notifikasi/page.tsx      # Notifikasi tenggat (/app/notifikasi)
    │       ├── pengaturan/page.tsx      # Pengaturan preferensi (/app/pengaturan)
    │       └── kurator/page.tsx         # Panel Kurator (/app/kurator)
    ├── components/
    │   ├── brand/                       # Logo.tsx, MalangSkylineVisual.tsx
    │   ├── layout/                      # AppShell.tsx, PublicHeader.tsx, PublicFooter.tsx
    │   ├── lokasi/                      # MalangInteractiveMap.tsx (Leaflet + OpenStreetMap)
    │   └── peta/                        # PetaUrusanView.tsx
    ├── data/
    │   ├── kota-malang-kb.ts            # Basis pengetahuan prosedur, instansi, dokumen, sumber resmi
    │   ├── panduan-faq.ts               # Data panduan & FAQ
    │   └── templates-surat.ts           # Data template surat
    └── lib/
        ├── rule-engine/
        │   ├── types.ts                 # Tipe & skema Zod domain (FaktaEkstraksiSchema, DefinisiProsedur, dll.)
        │   ├── evaluator.ts             # Evaluasi kondisi aktivasi prosedur
        │   ├── planner.ts               # Penyusunan Peta Urusan (susunPetaUrusan)
        │   ├── narrative-parser.ts      # Parser deterministik fallback (ekstrakFaktaDariNarasi)
        │   └── __tests__/planner.test.ts # Unit test Vitest rule engine
        ├── security/
        │   └── pii-masker.ts            # samarkanPII & deteksiPII
        ├── storage/
        │   └── rencana-store.ts         # Penyimpanan lokal browser (urussekali_rencana_v1, pref, laporan)
        └── utils/
            └── format.ts                # Helper format & token anonim
```

### Konvensi Kode
- **Import alias:** selalu gunakan `@/*` untuk impor internal dari `src/`.
- **Penamaan domain:** gunakan Bahasa Indonesia yang konsisten dengan kode eksisting (`peristiwa_id`, `kecamatan_malang`, `DefinisiProsedur`, `susunPetaUrusan`, `samarkanPII`, dll.).
- **Ekspor:** gunakan *named export* untuk komponen, helper, dan data; *default export* hanya untuk konvensi Next.js (`page.tsx`, `layout.tsx`, `next.config.ts`).
- **Client vs Server:** tambahkan `'use client';` secara eksplisit di baris pertama hanya pada file yang memakai state/effect/browser API (`localStorage`, Leaflet, event handler).
- **Validasi API & LLM:** semua payload API route dan output LLM wajib divalidasi dengan `zod` (`safeParse`) sebelum dipakai.

---

## 2. Proteksi Fitur yang Sudah Berjalan

**DILARANG** mengubah, menghapus, memindahkan, atau me-refactor fitur yang sudah berjalan kecuali diminta secara eksplisit **per file** oleh pengguna. Area yang dilindungi meliputi:
- **Peta interaktif Leaflet:** `src/components/lokasi/MalangInteractiveMap.tsx` dan `src/app/app/lokasi/page.tsx`.
- **Rule engine deterministik & tesnya:** seluruh file di `src/lib/rule-engine/` (`types.ts`, `evaluator.ts`, `planner.ts`, `narrative-parser.ts`, `__tests__/planner.test.ts`).
- **Basis pengetahuan & data terkurasi:** `src/data/kota-malang-kb.ts`, `src/data/panduan-faq.ts`, `src/data/templates-surat.ts`.
- **Halaman aplikasi & publik yang sudah ada:** `src/app/page.tsx`, seluruh halaman di `src/app/app/**`, `src/components/layout/**`, dan `src/components/peta/PetaUrusanView.tsx`.
- **API routes & skema database:** `src/app/api/**` dan `supabase/migrations/001_init_urussekali.sql` serta `supabase/seed.sql`.

Jika mengerjakan tugas baru, sentuh **hanya** file yang relevan dan disetujui. Jangan melakukan "bersih-bersih" atau refactor opportunistik pada file lain.

---

## 3. Batasan Teknis & Keamanan Privasi

1. **Dilarang menggunakan tipe `any`:** TypeScript berjalan dalam mode `strict: true`. Gunakan tipe eksplisit dari `src/lib/rule-engine/types.ts`, generic yang tepat, atau `unknown` disertai validasi/type narrowing (mis. `zod`).
2. **Dilarang menambah package baru tanpa izin:** jangan mengubah `package.json` atau menginstal library baru (`npm install <pkg>`) sebelum mendapat persetujuan eksplisit dari pengguna. Manfaatkan dependensi yang sudah terpasang (`next`, `react`, `zod`, `lucide-react`, `leaflet`, `tailwindcss`, `vitest`).
3. **Dilarang menyimpan atau mengirim PII mentah:**
   - Jangan pernah meminta, menyimpan (di Supabase, `localStorage`, URL, atau log server), ataupun mengirim mentah ke LLM data identitas sensitif seperti **NIK (16 digit), nomor KTP, nomor KK, nomor telepon, nomor rekening/BPJS, atau alamat email**.
   - Setiap teks bebas dari pengguna wajib melewati `samarkanPII()` (dan bila perlu dicek dengan `deteksiPII()`) dari `src/lib/security/pii-masker.ts` sebelum diproses LLM atau disimpan.
   - Rencana warga bersifat anonim dan diakses melalui `token_akses`, bukan akun berbasis NIK/KTP.
4. **Wajib verifikasi tipe setiap selesai edit:** jalankan `npx tsc --noEmit` (atau `npm run typecheck`) setiap kali selesai mengubah kode TypeScript/TSX dan pastikan tidak ada error. Jika menyentuh `src/lib/rule-engine/`, jalankan juga `npm run test`.

---

## 4. Batasan UI & Konsistensi Desain

Pertahankan bahasa visual layanan publik yang bersih, tenang, dan mudah dibaca sesuai `src/app/globals.css` dan `src/app/layout.tsx`:

- **Palet warna eksisting (CSS variables):**
  - Latar: `--bg-page` (`#f5f7fa`), `--bg-surface` (`#ffffff`), `--bg-raised` (`#eceff4`)
  - Border: `--border-hairline`, `--border-strong`
  - Teks: `--text-primary` (`#111827`), `--text-secondary` (`#4b5565`), `--text-muted` (`#6b7487`)
  - Aksen & semantik: `--accent` (`#1d4ed8`), `--accent-hover` (`#1e40af`), `--accent-soft` (`#eff4ff`), `--positive` (`#16a34a`), `--warning` (`#b45309`), `--danger` (`#dc2626`)
- **Tipografi & kelas bantu:** gunakan `Plus Jakarta Sans` (`--font-sans`), `JetBrains Mono` (`--font-mono`, `.font-mono-tabular`, `.tabular-nums`), `.surface-card`, `.surface-raised`, `.animate-enter`, serta pertahankan kelas cetak `.no-print` / `.print-only` (`@media print`).
- **Ikon:** gunakan `lucide-react` secara konsisten.
- **Dilarang memasukkan elemen AI slop:**
  - Tidak boleh memakai gradasi neon, gradasi pelangi, atau warna mencolok di luar palet proyek.
  - Tidak boleh memakai *glassmorphism* (efek kaca transparan/`backdrop-blur` dekoratif pada kartu).
  - Tidak boleh memakai *glow*/bayangan berat yang berlebihan.
  - Tidak boleh memakai emoji dekoratif pada judul, tombol, badge, menu, atau label UI.

---

## 5. Aturan Alur Kerja (Wajib Persetujuan Sebelum Edit)

Sebelum membuat, mengedit, atau menghapus kode apa pun:
1. **Tampilkan rencana ringkas** berisi **daftar lengkap file yang akan diubah atau dibuat** beserta tujuan perubahan masing-masing file.
2. **Tunggu persetujuan eksplisit** dari pengguna sebelum menulis atau memodifikasi kode.
3. Setelah disetujui dan selesai mengedit, jalankan `npx tsc --noEmit` dan laporkan hasilnya secara singkat dan jujur.
