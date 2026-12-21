# UrusSekali — Navigasi Administrasi Publik Kota Malang

**UrusSekali** membantu warga Kota Malang mengubah satu cerita situasi hidup (kematian keluarga, pernikahan, kelahiran anak, atau pindah domisili) menjadi **Peta Urusan** berurutan lengkap dengan syarat dokumen, tenggat kalender resmi, lokasi kantor, serta draf surat siap cetak.

## Arsitektur Utama

1. **Rule Engine Deterministik (`src/lib/rule-engine/`)**
   - `evaluator.ts`: Mengevaluasi JSON Rule DSL (`all`, `any`, `eq`, `neq`, `in`) tanpa `eval()`, termasuk penanganan khusus opsi `"tidak_tahu"` menjadi langkah **Kondisional** beserta petunjuk verifikasi.
   - `planner.ts`: Membangun *Directed Acyclic Graph* (DAG) ketergantungan dokumen (`prosedur_hasil -> prosedur_syarat`) menggunakan **Kahn's Algorithm**, menentukan `tahap_level` paralel, menghitung tenggat kalender, dan menyusun **Berkas Sekali Jalan** per instansi.
   - `narrative-parser.ts`: Ekstraksi fakta awal deterministik dengan validasi skema `Zod` (`FaktaEkstraksiSchema`).
2. **Guardrail Privasi UU PDP (`src/lib/security/pii-masker.ts`)**
   - Prinsip minimisasi data: tidak meminta atau menyimpan NIK, Nomor KK, maupun nama asli di database.
   - `samarkanPII()` menyamarkan pola NIK 16 digit, nomor telepon Indonesia, nomor rekening/BPJS, dan alamat email sebelum teks diproses.
3. **Skema PostgreSQL + pgvector (`supabase/migrations/` & `supabase/seed.sql`)**
   - Skema tabel `peristiwa`, `instansi`, `dokumen`, `prosedur`, `prosedur_syarat`, `prosedur_hasil`, `sumber`, `sumber_chunk` (indeks HNSW `vector_cosine_ops`), `rencana`, `rencana_langkah`, dan `laporan_perubahan` beserta kebijakan RLS.
4. **Antarmuka Web Responsif (Next.js App Router + Tailwind CSS)**
   - Landing page, Ruang Kerja (`/app`), Alur 3 Langkah Buat Peta (`/app/buat`), Peta Urusan Master-Detail + Chat per Langkah + Ekspor Cetak/PDF (`/app/peta`), Riwayat (`/app/riwayat`), Template Surat Siap Cetak (`/app/template`), Direktori Lokasi Kota Malang (`/app/lokasi`), Panduan & FAQ (`/app/panduan`), Notifikasi (`/app/notifikasi`), Pengaturan (`/app/pengaturan`), dan Panel Kurator (`/app/kurator`).

## Menjalankan Proyek Secara Lokal

```bash
npm install
npm test        # Menjalankan unit test Vitest untuk Rule Engine & PII masker
npm run dev     # Menjalankan server pengembangan di http://localhost:3000
```

Salin `.env.example` menjadi `.env.local` apabila ingin menghubungkan `GEMINI_API_KEY` dan kredensial `Supabase` untuk persistensi cloud & RAG `pgvector`. Tanpa env tambahan, seluruh fitur aplikasi tetap berjalan penuh menggunakan basis pengetahuan terkurasi Kota Malang.

