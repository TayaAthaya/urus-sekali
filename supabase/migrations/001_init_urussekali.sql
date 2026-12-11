-- ============================================================================
-- MIGRASI 001: INISIALISASI SKEMA DATABASE URUSSEKALI (POSTGRESQL + PGVECTOR)
-- Berdasarkan Spesifikasi Teknis Fondasi UrusSekali & UU PDP (Data Minimization)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Tipe Enum untuk menjaga konsistensi nilai di level database
DO $$ BEGIN
  CREATE TYPE kanal_layanan AS ENUM ('online', 'offline', 'hybrid');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE status_langkah AS ENUM ('belum', 'selesai', 'kondisional');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE status_laporan AS ENUM ('baru', 'ditinjau', 'selesai', 'ditolak');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. Tabel Peristiwa Hidup (MVP: kelahiran, pernikahan, kematian, pindah)
CREATE TABLE IF NOT EXISTS peristiwa (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  ikon TEXT NOT NULL,
  fakta_wajib JSONB NOT NULL DEFAULT '[]'::jsonb,
  urutan_tampil INT NOT NULL DEFAULT 0,
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Instansi Layanan di Kota Malang
CREATE TABLE IF NOT EXISTS instansi (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL, -- 'dukcapil', 'kecamatan', 'kua', 'bpjs', 'taspen'
  wilayah_kecamatan TEXT, -- NULL jika berlaku se-Kota Malang
  alamat TEXT NOT NULL,
  jam_layanan TEXT NOT NULL,
  maps_url TEXT NOT NULL,
  kontak TEXT,
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Master Dokumen (Syarat & Keluaran)
CREATE TABLE IF NOT EXISTS dokumen (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  keterangan TEXT NOT NULL,
  format_dokumen TEXT NOT NULL DEFAULT 'Asli & Fotokopi'
);

-- 4. Tabel Prosedur Administrasi
CREATE TABLE IF NOT EXISTS prosedur (
  id TEXT PRIMARY KEY,
  peristiwa_id TEXT NOT NULL REFERENCES peristiwa(id) ON DELETE RESTRICT,
  instansi_id TEXT NOT NULL REFERENCES instansi(id) ON DELETE RESTRICT,
  nama TEXT NOT NULL,
  ringkasan TEXT NOT NULL,
  kanal kanal_layanan NOT NULL DEFAULT 'offline',
  tautan_online TEXT,
  estimasi_hari INT NOT NULL DEFAULT 1 CHECK (estimasi_hari >= 0),
  biaya TEXT NOT NULL DEFAULT 'Gratis (Rp 0)',
  tenggat_hari_dari_kejadian INT CHECK (tenggat_hari_dari_kejadian >= 0),
  kondisi_aktivasi JSONB NOT NULL DEFAULT '{"all": []}'::jsonb,
  kondisi_tidak_tahu_hint TEXT,
  wajib BOOLEAN NOT NULL DEFAULT TRUE,
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Relasi Many-to-Many Pembentuk DAG (Syarat & Hasil Dokumen)
CREATE TABLE IF NOT EXISTS prosedur_syarat (
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  dokumen_id TEXT NOT NULL REFERENCES dokumen(id) ON DELETE RESTRICT,
  wajib BOOLEAN NOT NULL DEFAULT TRUE,
  catatan TEXT,
  PRIMARY KEY (prosedur_id, dokumen_id)
);

CREATE TABLE IF NOT EXISTS prosedur_hasil (
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  dokumen_id TEXT NOT NULL REFERENCES dokumen(id) ON DELETE RESTRICT,
  PRIMARY KEY (prosedur_id, dokumen_id)
);

-- 6. Tabel Sumber Regulasi Resmi & Potongan Teks Vektor RAG
CREATE TABLE IF NOT EXISTS sumber (
  id TEXT PRIMARY KEY,
  judul TEXT NOT NULL,
  instansi_penerbit TEXT NOT NULL,
  nomor_peraturan TEXT,
  tautan_resmi TEXT NOT NULL,
  tanggal_verifikasi DATE NOT NULL DEFAULT CURRENT_DATE,
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS prosedur_sumber (
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  sumber_id TEXT NOT NULL REFERENCES sumber(id) ON DELETE CASCADE,
  PRIMARY KEY (prosedur_id, sumber_id)
);

CREATE TABLE IF NOT EXISTS sumber_chunk (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sumber_id TEXT NOT NULL REFERENCES sumber(id) ON DELETE CASCADE,
  pasal_atau_bagian TEXT,
  konten TEXT NOT NULL,
  embedding VECTOR(768),
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sumber_chunk_embedding
  ON sumber_chunk USING hnsw (embedding vector_cosine_ops);

-- 7. Tabel Sesi Rencana Warga (Anonim, akses via token_akses 256-bit, tanpa PII)
CREATE TABLE IF NOT EXISTS rencana (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_akses TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  peristiwa_id TEXT NOT NULL REFERENCES peristiwa(id) ON DELETE RESTRICT,
  tanggal_kejadian DATE,
  kecamatan_malang TEXT,
  fakta JSONB NOT NULL DEFAULT '{}'::jsonb,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rencana_langkah (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rencana_id UUID NOT NULL REFERENCES rencana(id) ON DELETE CASCADE,
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE RESTRICT,
  tahap_level INT NOT NULL DEFAULT 1,
  urutan INT NOT NULL,
  status status_langkah NOT NULL DEFAULT 'belum',
  tenggat_kalender DATE,
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (rencana_id, prosedur_id)
);

-- 8. Tabel Antrean Laporan Perubahan dari Warga
CREATE TABLE IF NOT EXISTS laporan_perubahan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  deskripsi_perbedaan TEXT NOT NULL,
  sumber_informasi TEXT,
  status status_laporan NOT NULL DEFAULT 'baru',
  catatan_kurator TEXT,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- KEBIJAKAN ROW-LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE peristiwa ENABLE ROW LEVEL SECURITY;
ALTER TABLE instansi ENABLE ROW LEVEL SECURITY;
ALTER TABLE dokumen ENABLE ROW LEVEL SECURITY;
ALTER TABLE prosedur ENABLE ROW LEVEL SECURITY;
ALTER TABLE prosedur_syarat ENABLE ROW LEVEL SECURITY;
ALTER TABLE prosedur_hasil ENABLE ROW LEVEL SECURITY;
ALTER TABLE sumber ENABLE ROW LEVEL SECURITY;
ALTER TABLE prosedur_sumber ENABLE ROW LEVEL SECURITY;
ALTER TABLE sumber_chunk ENABLE ROW LEVEL SECURITY;
ALTER TABLE rencana ENABLE ROW LEVEL SECURITY;
ALTER TABLE rencana_langkah ENABLE ROW LEVEL SECURITY;
ALTER TABLE laporan_perubahan ENABLE ROW LEVEL SECURITY;

-- Publik hanya bisa membaca Master Pengetahuan & Referensi
CREATE POLICY "Publik baca peristiwa" ON peristiwa FOR SELECT USING (aktif = TRUE);
CREATE POLICY "Publik baca instansi" ON instansi FOR SELECT USING (TRUE);
CREATE POLICY "Publik baca dokumen" ON dokumen FOR SELECT USING (TRUE);
CREATE POLICY "Publik baca prosedur" ON prosedur FOR SELECT USING (aktif = TRUE);
CREATE POLICY "Publik baca prosedur_syarat" ON prosedur_syarat FOR SELECT USING (TRUE);
CREATE POLICY "Publik baca prosedur_hasil" ON prosedur_hasil FOR SELECT USING (TRUE);
CREATE POLICY "Publik baca sumber" ON sumber FOR SELECT USING (aktif = TRUE);
CREATE POLICY "Publik baca prosedur_sumber" ON prosedur_sumber FOR SELECT USING (TRUE);
CREATE POLICY "Publik baca sumber_chunk" ON sumber_chunk FOR SELECT USING (TRUE);

-- Publik boleh mengirim laporan perubahan (rate-limit di layer API server)
CREATE POLICY "Publik kirim laporan perubahan" ON laporan_perubahan FOR INSERT WITH CHECK (TRUE);

-- Role kurator terautentikasi (custom claim / role = 'kurator' atau authenticated admin)
CREATE POLICY "Kurator kelola peristiwa" ON peristiwa FOR ALL
  USING (auth.jwt() ->> 'role' = 'kurator' OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'kurator');
CREATE POLICY "Kurator kelola instansi" ON instansi FOR ALL
  USING (auth.jwt() ->> 'role' = 'kurator' OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'kurator');
CREATE POLICY "Kurator kelola dokumen" ON dokumen FOR ALL
  USING (auth.jwt() ->> 'role' = 'kurator' OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'kurator');
CREATE POLICY "Kurator kelola prosedur" ON prosedur FOR ALL
  USING (auth.jwt() ->> 'role' = 'kurator' OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'kurator');
CREATE POLICY "Kurator kelola laporan" ON laporan_perubahan FOR SELECT
  USING (auth.jwt() ->> 'role' = 'kurator' OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'kurator');
CREATE POLICY "Kurator moderasi laporan" ON laporan_perubahan FOR UPDATE
  USING (auth.jwt() ->> 'role' = 'kurator' OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'kurator');
