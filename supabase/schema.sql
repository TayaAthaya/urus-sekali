-- ============================================================================
-- URUSSEKALI — SKEMA DATABASE POSTGRESQL + PGVECTOR (TAHAP 1)
-- Referensi: docs/PRD.md Bagian 10 (Model Data) & AGENTS.md (Privasi UU PDP)
-- Dimensi Embedding: vector(768) untuk Gemini API Embedding
-- ============================================================================

-- Ekstensi wajib
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Enum tipe data untuk konsistensi domain
DO $$ BEGIN
  CREATE TYPE kanal_layanan AS ENUM ('online', 'offline', 'hybrid');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE status_rencana_langkah AS ENUM ('belum', 'selesai', 'kondisional');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE status_laporan_perubahan AS ENUM ('baru', 'ditinjau', 'selesai', 'ditolak');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================================
-- 1. peristiwa
-- ============================================================================
CREATE TABLE IF NOT EXISTS peristiwa (
  id TEXT PRIMARY KEY CHECK (id IN ('kelahiran', 'pernikahan', 'kematian', 'pindah_domisili')),
  nama TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  fakta_wajib JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(fakta_wajib) = 'array')
);

-- ============================================================================
-- 2. instansi
-- ============================================================================
CREATE TABLE IF NOT EXISTS instansi (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  alamat TEXT NOT NULL,
  jam_layanan TEXT NOT NULL,
  maps_url TEXT NOT NULL,
  kontak TEXT,
  wilayah TEXT -- NULL jika berlaku seluruh Kota Malang, atau nama kecamatan (Blimbing/Kedungkandang/Klojen/Lowokwaru/Sukun)
);

CREATE INDEX IF NOT EXISTS idx_instansi_wilayah
  ON instansi (wilayah);

-- ============================================================================
-- 3. dokumen
-- ============================================================================
CREATE TABLE IF NOT EXISTS dokumen (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  keterangan TEXT NOT NULL
);

-- ============================================================================
-- 4. prosedur
-- ============================================================================
CREATE TABLE IF NOT EXISTS prosedur (
  id TEXT PRIMARY KEY,
  peristiwa_id TEXT NOT NULL REFERENCES peristiwa(id) ON DELETE RESTRICT,
  nama TEXT NOT NULL,
  instansi_id TEXT NOT NULL REFERENCES instansi(id) ON DELETE RESTRICT,
  kanal kanal_layanan NOT NULL DEFAULT 'offline',
  estimasi_hari INT NOT NULL DEFAULT 1 CHECK (estimasi_hari >= 0),
  biaya TEXT NOT NULL DEFAULT 'Gratis (Rp 0)',
  tenggat_hari_dari_kejadian INT CHECK (tenggat_hari_dari_kejadian >= 0),
  kondisi_aktivasi JSONB NOT NULL DEFAULT '{"all": []}'::jsonb
    CHECK (jsonb_typeof(kondisi_aktivasi) = 'object'),
  deskripsi TEXT NOT NULL,
  petunjuk_tidak_tahu TEXT
);

CREATE INDEX IF NOT EXISTS idx_prosedur_peristiwa_id
  ON prosedur (peristiwa_id);

CREATE INDEX IF NOT EXISTS idx_prosedur_instansi_id
  ON prosedur (instansi_id);

-- ============================================================================
-- 5. prosedur_syarat (Edge DAG: dokumen syarat -> prosedur)
-- ============================================================================
CREATE TABLE IF NOT EXISTS prosedur_syarat (
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  dokumen_id TEXT NOT NULL REFERENCES dokumen(id) ON DELETE RESTRICT,
  wajib BOOLEAN NOT NULL DEFAULT TRUE,
  catatan TEXT,
  PRIMARY KEY (prosedur_id, dokumen_id)
);

CREATE INDEX IF NOT EXISTS idx_prosedur_syarat_dokumen_id
  ON prosedur_syarat (dokumen_id);

-- ============================================================================
-- 6. prosedur_hasil (Edge DAG: prosedur -> dokumen keluaran)
-- ============================================================================
CREATE TABLE IF NOT EXISTS prosedur_hasil (
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  dokumen_id TEXT NOT NULL REFERENCES dokumen(id) ON DELETE RESTRICT,
  PRIMARY KEY (prosedur_id, dokumen_id)
);

CREATE INDEX IF NOT EXISTS idx_prosedur_hasil_dokumen_id
  ON prosedur_hasil (dokumen_id);

-- ============================================================================
-- 7. sumber
-- ============================================================================
CREATE TABLE IF NOT EXISTS sumber (
  id TEXT PRIMARY KEY,
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  judul TEXT NOT NULL,
  tanggal_verifikasi DATE NOT NULL,
  kurator TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sumber_prosedur_id
  ON sumber (prosedur_id);

-- ============================================================================
-- 8. sumber_chunk (Potongan sumber resmi + embedding pgvector 768 untuk Gemini)
-- ============================================================================
CREATE TABLE IF NOT EXISTS sumber_chunk (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sumber_id TEXT NOT NULL REFERENCES sumber(id) ON DELETE CASCADE,
  teks TEXT NOT NULL,
  embedding VECTOR(768)
);

CREATE INDEX IF NOT EXISTS idx_sumber_chunk_sumber_id
  ON sumber_chunk (sumber_id);

CREATE INDEX IF NOT EXISTS idx_sumber_chunk_embedding
  ON sumber_chunk USING hnsw (embedding vector_cosine_ops);

-- ============================================================================
-- 9. rencana (ANONIM — UU PDP: DILARANG menyimpan nama lengkap, NIK, no KTP/KK)
-- ============================================================================
CREATE TABLE IF NOT EXISTS rencana (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_akses TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  fakta JSONB NOT NULL DEFAULT '{}'::jsonb
    CHECK (
      jsonb_typeof(fakta) = 'object'
      AND NOT (
        fakta ?| ARRAY[
          'nama',
          'nama_lengkap',
          'nik',
          'no_ktp',
          'nomor_ktp',
          'no_kk',
          'nomor_kk',
          'no_rekening',
          'nomor_rekening',
          'alamat_lengkap',
          'alamat_rumah'
        ]
      )
    ),
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rencana_dibuat_pada
  ON rencana (dibuat_pada DESC);

-- ============================================================================
-- 10. rencana_langkah
-- ============================================================================
CREATE TABLE IF NOT EXISTS rencana_langkah (
  rencana_id UUID NOT NULL REFERENCES rencana(id) ON DELETE CASCADE,
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE RESTRICT,
  urutan INT NOT NULL CHECK (urutan > 0),
  tenggat DATE,
  status status_rencana_langkah NOT NULL DEFAULT 'belum',
  PRIMARY KEY (rencana_id, prosedur_id)
);

CREATE INDEX IF NOT EXISTS idx_rencana_langkah_rencana_urutan
  ON rencana_langkah (rencana_id, urutan);

-- ============================================================================
-- 11. laporan_perubahan
-- ============================================================================
CREATE TABLE IF NOT EXISTS laporan_perubahan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prosedur_id TEXT NOT NULL REFERENCES prosedur(id) ON DELETE CASCADE,
  isi TEXT NOT NULL,
  status status_laporan_perubahan NOT NULL DEFAULT 'baru',
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_laporan_perubahan_prosedur_status
  ON laporan_perubahan (prosedur_id, status);
