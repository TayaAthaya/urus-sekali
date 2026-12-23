-- ============================================================================
-- MIGRASI 002: PEMBERSIHAN OTOMATIS RENCANA TANPA AKTIVITAS SELAMA 14 HARI
-- Menghapus baris pada tabel `rencana` (serta `rencana_langkah` via CASCADE)
-- apabila `diperbarui_pada` sudah lebih dari 14 hari dari waktu sekarang.
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_rencana_diperbarui_pada
  ON public.rencana (diperbarui_pada);

CREATE OR REPLACE FUNCTION public.hapus_rencana_kedaluwarsa()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jumlah_terhapus INT;
BEGIN
  DELETE FROM public.rencana
  WHERE diperbarui_pada < NOW() - INTERVAL '14 days';

  GET DIAGNOSTICS jumlah_terhapus = ROW_COUNT;
  RETURN jumlah_terhapus;
END;
$$;

-- Aktifkan pg_cron untuk penjadwalan harian di Supabase
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

-- Pastikan jadwal lama dengan nama yang sama dihapus dulu agar idempoten
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'cleanup-rencana-14-hari'
  ) THEN
    PERFORM cron.unschedule('cleanup-rencana-14-hari');
  END IF;
END $$;

-- Jalankan setiap hari pukul 03:00 UTC (10:00 WIB)
SELECT cron.schedule(
  'cleanup-rencana-14-hari',
  '0 3 * * *',
  $$SELECT public.hapus_rencana_kedaluwarsa();$$
);
