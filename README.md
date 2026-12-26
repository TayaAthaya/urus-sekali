# UrusSekali — Ceritakan Sekali, Urusan Beres

**Aplikasi Web Navigasi Administrasi Publik Berbasis Peristiwa Hidup untuk Kota Malang.**

**Live Demo:** [https://urus-sekali.vercel.app/](https://urus-sekali.vercel.app/)

**UrusSekali** membantu warga Kota Malang mengubah satu cerita situasi hidup (**kematian anggota keluarga**, **pernikahan**, **kelahiran anak**, atau **pindah domisili**) menjadi **Peta Urusan** yang personal dan berurutan—lengkap dengan daftar syarat dokumen, **Berkas Sekali Jalan** per instansi, kalkulasi tenggat kalender resmi, direktori lokasi kantor layanan, draf surat siap unduh/cetak, serta asisten tanya-jawab per langkah yang terikat pada basis pengetahuan terkurasi.

---

## Mengapa UrusSekali?

Mengurus administrasi lintas instansi (Kelurahan, Dispendukcapil, KUA, BPJS Kesehatan, BPJS Ketenagakerjaan, PT Taspen) sering membuat warga bolak-balik karena syarat yang tercecer dan ketergantungan antardokumen yang tidak dijelaskan secara runtut.

UrusSekali hadir sebagai **lapisan navigasi** di sisi warga dengan prinsip:
> **AI memahami cerita dan menjelaskan dengan bahasa awam; *rule engine* deterministik yang menentukan prosedur, urutan, dan tenggat.**

Aplikasi ini menerapkan *privacy by design* sesuai UU Pelindungan Data Pribadi (UU No. 27 Tahun 2022): **tidak meminta atau menyimpan NIK, nomor KK, maupun nama asli**.

---

## Fitur Utama

1. **Intake Cerita & Input Suara (`/app/buat`)**
   - Ceritakan situasi dengan bahasa sehari-hari (atau pilih pintasan peristiwa).
   - Mendukung **input suara** melalui Web Speech API maupun rekaman audio yang ditranskrip via Gemini (`/api/transcribe-audio`).
   - Ekstraksi fakta menggunakan `gemini-2.5-flash` tervalidasi skema `Zod` (`FaktaEkstraksiSchema`), dengan **fallback parser deterministik** (`ekstrakFaktaDariNarasi`) sehingga tetap berjalan penuh meskipun tanpa `GEMINI_API_KEY`.
2. **Klarifikasi Dinamis & Mode Kondisional**
   - Menampilkan 3–5 pertanyaan singkat berbentuk pilihan (*Ya / Tidak / Tidak tahu*) untuk fakta wajib yang belum terisi.
   - Jawaban *"Tidak tahu"* tidak dihilangkan diam-diam, melainkan ditampilkan sebagai langkah **Kondisional** beserta petunjuk cara memastikannya.
3. **Peta Urusan Berurutan (`/app/peta` & `/app/peta/[id]`)**
   - Tampilan **Timeline** dan **Checklist** dengan penanda langkah paralel (*Tahap*).
   - **Berkas Sekali Jalan** yang menggabungkan syarat beberapa prosedur pada instansi yang sama.
   - Kalkulasi tenggat kalender otomatis dari tanggal kejadian (misalnya 30 hari akta kematian, 28 hari BPJS bayi baru lahir).
   - Cetak & ekspor PDF Peta Urusan, serta tombol **Lapor Perbedaan Syarat** yang masuk ke antrean kurator.
4. **Tanya-Jawab per Langkah (`/api/step-chat`)**
   - Menjawab pertanyaan warga per langkah berdasarkan data prosedur terkurasi (`kota-malang-kb.ts`) dengan sitasi sumber resmi, serta fallback deterministik berbasis kata kunci bila tanpa API key.
5. **Template Surat Resmi (`/app/template`)**
   - Draf surat pendukung (surat kuasa, surat pernyataan ahli waris, surat keterangan pelapor, dll.) yang diproses **100% di peramban pengguna**, dapat disalin, dicetak, atau diunduh sebagai **PDF** (generator PDF pure-TypeScript).
6. **Direktori Lokasi Kota Malang (`/app/lokasi`)**
   - Peta interaktif **Leaflet + OpenStreetMap** dan direktori **12 lokasi layanan terkurasi** di Kota Malang (Dispendukcapil MPP Merdeka, 5 kantor kecamatan, KUA, BPJS Kesehatan, BPJS Ketenagakerjaan, PT Taspen).
7. **Riwayat, Notifikasi, Panduan & Panel Kurator**
   - **Riwayat Urusan** (`/app/riwayat`) dan **Notifikasi Tenggat** (`/app/notifikasi`) tersimpan lokal atau via `token_akses` anonim.
   - **Panduan & FAQ** (`/app/panduan`) berisi ringkasan regulasi dan penjelasan privasi.
   - **Panel Kurator** (`/app/kurator`) menampilkan transparansi **22 aturan layanan** (kematian 7, kelahiran 4, pernikahan 6, pindah 5) dan daftar laporan warga.

---

## Arsitektur & Teknologi

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`)
- **Styling & UI:** Tailwind CSS v4, Lucide React, Motion, Leaflet
- **Validasi:** Zod v4
- **Rule Engine Deterministik (`src/lib/rule-engine/`):**
  - `evaluator.ts`: Mengevaluasi JSON Rule DSL (`all`, `any`, `eq`, `neq`, `in`) tanpa `eval()`.
  - `planner.ts`: Menyusun *Directed Acyclic Graph* (DAG) ketergantungan dokumen (`prosedur_hasil -> prosedur_syarat`) menggunakan **Kahn's Algorithm**, menentukan `tahap_level` paralel, menghitung tenggat, dan menyusun **Berkas Sekali Jalan**.
  - `narrative-parser.ts`: Parser naratif deterministik fallback.
- **Guardrail Privasi (`src/lib/security/pii-masker.ts`):**
  - `samarkanPII()` dan `deteksiPII()` menyamarkan NIK (16 digit), nomor telepon Indonesia, nomor rekening/BPJS, dan alamat email sebelum teks diproses atau dikirim ke API eksternal.
- **Database & Skema (`supabase/migrations/001_init_urussekali.sql` & `supabase/seed.sql`):**
  - 12 tabel PostgreSQL + `pgvector`: `peristiwa`, `instansi`, `dokumen`, `prosedur`, `prosedur_syarat`, `prosedur_hasil`, `sumber`, `prosedur_sumber`, `sumber_chunk` (`VECTOR(768)` dengan indeks HNSW `vector_cosine_ops`), `rencana`, `rencana_langkah`, dan `laporan_perubahan` beserta kebijakan RLS.
- **Pengujian:** Vitest (`src/lib/rule-engine/__tests__/planner.test.ts`).

---

## Menjalankan Secara Lokal

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan unit test (Vitest)
npm test

# 3. Verifikasi tipe TypeScript
npm run typecheck

# 4. Jalankan server pengembangan di http://localhost:3000
npm run dev
```

### Konfigurasi Environment (Opsional)

Salin `.env.example` menjadi `.env.local` apabila ingin mengaktifkan integrasi Gemini API dan persistensi Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
```

Tanpa konfigurasi `.env.local`, seluruh fitur inti aplikasi tetap berjalan menggunakan basis pengetahuan terkurasi Kota Malang dan penyimpanan lokal peramban.
