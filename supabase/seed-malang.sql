-- ============================================================================
-- URUSSEKALI — SEED DATA AWAL KOTA MALANG (TAHAP 1)
-- Jalankan setelah supabase/schema.sql
--
-- CATATAN VERIFIKASI:
-- Semua alamat, nomor telepon, jam layanan, dan URL spesifik instansi yang
-- ditandai `-- TODO: verifikasi tim` WAJIB dicek ulang langsung ke situs resmi
-- atau kantor instansi di Kota Malang sebelum demo final.
-- ============================================================================

-- ============================================================================
-- 1. PERISTIWA HIDUP (MVP: 4 Peristiwa di Kota Malang)
-- ============================================================================
INSERT INTO peristiwa (id, nama, deskripsi, fakta_wajib) VALUES
  (
    'kematian',
    'Kematian Anggota Keluarga',
    'Panduan berurutan pengurusan Akta Kematian, pembaruan Kartu Keluarga, penonaktifan BPJS Kesehatan, klaim BPJS Ketenagakerjaan atau PT TASPEN, serta arahan awal surat ahli waris di Kota Malang.',
    '["tanggal_kejadian", "kecamatan_malang", "status_pegawai", "peserta_bpjs_kesehatan", "peserta_bpjs_ketenagakerjaan"]'::jsonb
  ),
  (
    'kelahiran',
    'Kelahiran Anak',
    'Panduan pengurusan Akta Kelahiran, pembaruan Kartu Keluarga, Kartu Identitas Anak (KIA), dan pendaftaran bayi baru lahir ke BPJS Kesehatan di Kota Malang.',
    '["tanggal_kejadian", "kecamatan_malang", "peserta_bpjs_kesehatan"]'::jsonb
  ),
  (
    'pernikahan',
    'Pernikahan',
    'Panduan pencatatan pernikahan di KUA atau Dispendukcapil Kota Malang, pembaruan Kartu Keluarga, dan penyesuaian status pada KTP-el.',
    '["tanggal_kejadian", "kecamatan_malang", "jenis_pernikahan"]'::jsonb
  ),
  (
    'pindah_domisili',
    'Pindah Domisili',
    'Panduan pengurusan surat pindah (SKPWNI), pembaruan KK dan KTP-el di alamat baru Kota Malang, serta pemindahan fasilitas kesehatan (faskes) BPJS Kesehatan.',
    '["tanggal_kejadian", "kecamatan_malang", "jenis_pindah", "peserta_bpjs_kesehatan"]'::jsonb
  )
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  deskripsi = EXCLUDED.deskripsi,
  fakta_wajib = EXCLUDED.fakta_wajib;

-- ============================================================================
-- 2. INSTANSI LAYANAN DI KOTA MALANG
-- ============================================================================
INSERT INTO instansi (id, nama, alamat, jam_layanan, maps_url, kontak, wilayah) VALUES
  -- TODO: verifikasi tim — cek ulang alamat detail loket MPP Merdeka / Dispendukcapil, jam layanan terbaru, dan nomor kontak resmi
  (
    'dukcapil-malang',
    'Dispendukcapil Kota Malang (MPP Merdeka)',
    'Mal Pelayanan Publik Merdeka, Jl. Merdeka Timur, Kiduldalem, Kec. Klojen, Kota Malang',
    'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB (perlu konfirmasi jadwal loket terbaru)',
    'https://www.google.com/maps/search/?api=1&query=Dispendukcapil+Kota+Malang+MPP+Merdeka',
    'Portal layanan: https://dispendukcapil.malangkota.go.id',
    NULL
  ),
  -- TODO: verifikasi tim — cek alamat & jam layanan Kelurahan sesuai domisili warga
  (
    'kelurahan-malang',
    'Kantor Kelurahan Domisili Setempat (Kota Malang)',
    'Kantor Kelurahan sesuai alamat domisili pada Kartu Keluarga di Kota Malang',
    'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB (mengikuti jam kerja Pemkot Malang)',
    'https://www.google.com/maps/search/?api=1&query=Kantor+Kelurahan+Kota+Malang',
    'Hubungi sekretariat kelurahan setempat',
    NULL
  ),
  -- TODO: verifikasi tim — verifikasi alamat, jam layanan, dan nomor telepon 5 Kantor Kecamatan Kota Malang di lapangan/web resmi
  (
    'kec-blimbing',
    'Kantor Kecamatan Blimbing',
    'Jl. Raden Intan, Polowijen, Kec. Blimbing, Kota Malang',
    'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB',
    'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Blimbing+Kota+Malang',
    NULL,
    'Blimbing'
  ),
  (
    'kec-kedungkandang',
    'Kantor Kecamatan Kedungkandang',
    'Jl. Mayjen Sungkono, Kec. Kedungkandang, Kota Malang',
    'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB',
    'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Kedungkandang+Kota+Malang',
    NULL,
    'Kedungkandang'
  ),
  (
    'kec-klojen',
    'Kantor Kecamatan Klojen',
    'Jl. Surabaya No. 3, Sumbersari, Kec. Klojen, Kota Malang',
    'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB',
    'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Klojen+Kota+Malang',
    NULL,
    'Klojen'
  ),
  (
    'kec-lowokwaru',
    'Kantor Kecamatan Lowokwaru',
    'Jl. Cengger Ayam I, Tulusrejo, Kec. Lowokwaru, Kota Malang',
    'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB',
    'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Lowokwaru+Kota+Malang',
    NULL,
    'Lowokwaru'
  ),
  (
    'kec-sukun',
    'Kantor Kecamatan Sukun',
    'Jl. Keben, Bandungrejosari, Kec. Sukun, Kota Malang',
    'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB',
    'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Sukun+Kota+Malang',
    NULL,
    'Sukun'
  ),
  -- TODO: verifikasi tim — verifikasi alamat KUA tiap kecamatan & jam layanan Kemenag Kota Malang
  (
    'kua-malang',
    'Kantor Urusan Agama (KUA) Kecamatan / Kemenag Kota Malang',
    'KUA sesuai kecamatan domisili calon pengantin di Kota Malang',
    'Senin - Jumat 07.30 - 16.00 WIB',
    'https://www.google.com/maps/search/?api=1&query=KUA+Kota+Malang',
    'Portal SIMKAH: https://simkah4.kemenag.go.id',
    NULL
  ),
  -- TODO: verifikasi tim — verifikasi alamat tepat, jam layanan, dan nomor WhatsApp PANDAWA terbaru BPJS Kesehatan Cabang Malang
  (
    'bpjs-kes-malang',
    'BPJS Kesehatan Kantor Cabang Malang',
    'Jl. Tumenggung Suryo No. 44, Bunulrejo, Kec. Blimbing, Kota Malang',
    'Senin - Jumat 08.00 - 15.00 WIB',
    'https://www.google.com/maps/search/?api=1&query=BPJS+Kesehatan+Cabang+Malang',
    'Care Center 165 / Layanan PANDAWA',
    NULL
  ),
  -- TODO: verifikasi tim — verifikasi alamat tepat & jam layanan BPJS Ketenagakerjaan Cabang Malang
  (
    'bpjs-tk-malang',
    'BPJS Ketenagakerjaan Kantor Cabang Malang',
    'Jl. Dr. Soetomo No. 1, Klojen, Kec. Klojen, Kota Malang',
    'Senin - Jumat 08.00 - 15.30 WIB',
    'https://www.google.com/maps/search/?api=1&query=BPJS+Ketenagakerjaan+Cabang+Malang',
    'Layanan Masyarakat 175',
    NULL
  ),
  -- TODO: verifikasi tim — verifikasi alamat tepat & jam layanan PT TASPEN (Persero) Kantor Cabang Malang
  (
    'taspen-malang',
    'PT TASPEN (Persero) Kantor Cabang Malang',
    'Jl. Raden Intan, Polowijen, Kec. Blimbing, Kota Malang',
    'Senin - Jumat 08.00 - 15.00 WIB',
    'https://www.google.com/maps/search/?api=1&query=PT+Taspen+Cabang+Malang',
    'Call Center 1500919 / Portal: https://www.taspen.co.id',
    NULL
  )
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  alamat = EXCLUDED.alamat,
  jam_layanan = EXCLUDED.jam_layanan,
  maps_url = EXCLUDED.maps_url,
  kontak = EXCLUDED.kontak,
  wilayah = EXCLUDED.wilayah;

-- ============================================================================
-- 3. MASTER DOKUMEN (Syarat & Keluaran Skenario Kematian)
-- ============================================================================
INSERT INTO dokumen (id, nama, keterangan) VALUES
  -- Dokumen awal yang dibawa warga
  ('doc-surat-ket-kematian-awal', 'Surat Keterangan Kematian dari RS/Dokter atau Kelurahan', 'Surat keterangan asli yang menyatakan waktu dan tempat meninggalnya almarhum/almarhumah.'),
  ('doc-kk-lama', 'Kartu Keluarga (KK) Asli', 'Kartu Keluarga terakhir yang masih mencantumkan nama almarhum/almarhumah.'),
  ('doc-ktp-almarhum', 'KTP-el Asli Almarhum/Almarhumah', 'Diserahkan ke Dukcapil untuk pencabutan/penonaktifan data fisik (bila masih tersedia).'),
  ('doc-ktp-pelapor-saksi', 'KTP-el Pelapor dan 2 Orang Saksi', 'Identitas pelapor (keluarga/ahli waris) serta fotokopi KTP-el dua orang saksi.'),
  ('doc-kartu-bpjs-kes', 'Kartu BPJS Kesehatan / Data Kepesertaan JKN', 'Kartu fisik JKN-KIS, tangkapan layar Mobile JKN, atau data kepesertaan almarhum.'),
  ('doc-kartu-bpjs-tk', 'Kartu Peserta BPJS Ketenagakerjaan (KPJ)', 'Kartu peserta fisik atau digital dari aplikasi JMO atas nama almarhum.'),
  ('doc-sk-pensiun-karip', 'SK Pensiun / Kartu Identitas Pensiun (KARIP) atau SK PNS Terakhir', 'Dokumen status kepegawaian ASN atau pensiunan PNS/guru untuk pengajuan klaim PT TASPEN.'),
  ('doc-buku-tabungan-ahli-waris', 'Buku Tabungan Rekening Ahli Waris', 'Fotokopi halaman depan buku tabungan aktif milik pasangan/ahli waris penerima manfaat.'),
  ('doc-bukti-hubungan-ahli-waris', 'Buku Nikah / Akta Perkawinan atau Akta Kelahiran Ahli Waris', 'Dokumen pembuktian hubungan hukum antara almarhum dengan pasangan atau anak sebagai ahli waris.'),

  -- Dokumen keluaran (menjadi prasyarat prosedur tahap berikutnya dalam DAG)
  ('doc-akta-kematian', 'Kutipan Akta Kematian', 'Akta Kematian resmi bertanda tangan elektronik (TTE) dari Dispendukcapil Kota Malang.'),
  ('doc-kk-baru', 'Kartu Keluarga (KK) Terbaru', 'Kartu Keluarga mutakhir setelah penghapusan data almarhum dan pembaruan kepala keluarga.'),
  ('doc-bukti-nonaktif-bpjs-kes', 'Bukti Penonaktifan Kepesertaan BPJS Kesehatan', 'Konfirmasi tertulis/digital bahwa kepesertaan JKN almarhum telah dinonaktifkan.'),
  ('doc-bukti-klaim-bpjs-tk', 'Bukti Pencairan Klaim JKM / JHT BPJS Ketenagakerjaan', 'Tanda terima pengajuan dan pencairan manfaat Jaminan Kematian / Jaminan Hari Tua.'),
  ('doc-bukti-klaim-taspen', 'Bukti Pencairan Manfaat TASPEN & SK Pensiun Terusan/Janda/Duda', 'Dokumen penetapan Uang Duka Wafat, Asuransi Kematian, dan/atau pensiun janda/duda/yatim.'),
  ('doc-surat-ket-ahli-waris', 'Surat Keterangan Ahli Waris (Format Prosedural Kelurahan)', 'Surat keterangan administratif sebagai pengantar awal pengurusan rekening bank atau aset (bukan penetapan pembagian waris pengadilan).')
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  keterangan = EXCLUDED.keterangan;

-- ============================================================================
-- 4. PROSEDUR — SKENARIO KEMATIAN ANGGOTA KELUARGA DI KOTA MALANG
-- Struktur DAG (bebas siklus):
--   Tahap 1: proc-kematian-akta -> menghasilkan doc-akta-kematian
--   Tahap 2 (paralel):
--     - proc-kematian-kk-baru (butuh doc-akta-kematian) -> menghasilkan doc-kk-baru
--     - proc-kematian-nonaktif-bpjs-kes (butuh doc-akta-kematian) -> menghasilkan doc-bukti-nonaktif-bpjs-kes
--   Tahap 3 (paralel):
--     - proc-kematian-klaim-taspen (butuh doc-akta-kematian, doc-kk-baru) -> cabang PNS / Pensiunan PNS (termasuk guru PNS)
--     - proc-kematian-klaim-bpjs-tk (butuh doc-akta-kematian, doc-kk-baru) -> cabang peserta BPJS Ketenagakerjaan
--     - proc-kematian-ahli-waris-rekening (butuh doc-akta-kematian, doc-kk-baru) -> arahan awal rekening & aset
-- ============================================================================
INSERT INTO prosedur (
  id,
  peristiwa_id,
  nama,
  instansi_id,
  kanal,
  estimasi_hari,
  biaya,
  tenggat_hari_dari_kejadian,
  kondisi_aktivasi,
  deskripsi,
  petunjuk_tidak_tahu
) VALUES
  (
    'proc-kematian-akta',
    'kematian',
    'Penerbitan Akta Kematian',
    'dukcapil-malang',
    'hybrid',
    1,
    'Gratis (Rp 0)',
    30,
    '{"all": [{"field": "peristiwa", "operator": "eq", "value": "kematian"}]}'::jsonb,
    'Pelaporan dan pencatatan kematian di Dispendukcapil Kota Malang agar terbit Kutipan Akta Kematian resmi. Dokumen ini menjadi dasar wajib untuk pembaruan KK, penonaktifan BPJS, dan seluruh pengajuan klaim.',
    NULL
  ),
  (
    'proc-kematian-kk-baru',
    'kematian',
    'Pembaruan Kartu Keluarga (KK) Baru',
    'dukcapil-malang',
    'hybrid',
    1,
    'Gratis (Rp 0)',
    30,
    '{"all": [{"field": "peristiwa", "operator": "eq", "value": "kematian"}]}'::jsonb,
    'Pembaruan Kartu Keluarga untuk menghapus data anggota keluarga yang wafat serta menyesuaikan susunan kepala keluarga baru. Di Kota Malang, pengurusan ini umumnya dapat diajukan beriringan setelah pencatatan Akta Kematian.',
    NULL
  ),
  (
    'proc-kematian-nonaktif-bpjs-kes',
    'kematian',
    'Penonaktifan Kepesertaan BPJS Kesehatan',
    'bpjs-kes-malang',
    'hybrid',
    1,
    'Gratis (Rp 0)',
    30,
    '{"all": [{"field": "peristiwa", "operator": "eq", "value": "kematian"}, {"field": "peserta_bpjs_kesehatan", "operator": "eq", "value": "ya"}]}'::jsonb,
    'Pelaporan peserta meninggal dunia ke BPJS Kesehatan melalui layanan daring PANDAWA atau kantor cabang agar kepesertaan dinonaktifkan dan tagihan iuran (bagi peserta mandiri) berhenti.',
    'Jika belum yakin apakah almarhum terdaftar BPJS Kesehatan, cek status kepesertaan melalui Care Center 165 atau layanan PANDAWA dengan menyebutkan data peserta.'
  ),
  (
    'proc-kematian-klaim-taspen',
    'kematian',
    'Klaim Jaminan Kematian, Uang Duka Wafat & Pensiun Terusan (PT TASPEN)',
    'taspen-malang',
    'hybrid',
    5,
    'Gratis (Rp 0)',
    365,
    '{"all": [{"field": "peristiwa", "operator": "eq", "value": "kematian"}, {"field": "status_pegawai", "operator": "in", "value": ["pns_aktif", "pensiunan_pns"]}]}'::jsonb,
    'Pengajuan hak ahli waris bagi ASN aktif atau pensiunan PNS (termasuk guru PNS), mencakup Uang Duka Wafat (UDW), Asuransi Kematian (Askem), dan pengurusan pensiun terusan / pensiun janda-duda-yatim di PT TASPEN Cabang Malang.',
    'Jika belum yakin status kepegawaian atau kepesertaan TASPEN almarhum, periksa berkas SK Pensiun, kartu KARIP, atau konfirmasi ke PT TASPEN Call Center 1500919.'
  ),
  (
    'proc-kematian-klaim-bpjs-tk',
    'kematian',
    'Klaim Jaminan Kematian (JKM) & JHT BPJS Ketenagakerjaan',
    'bpjs-tk-malang',
    'hybrid',
    7,
    'Gratis (Rp 0)',
    NULL,
    '{"all": [{"field": "peristiwa", "operator": "eq", "value": "kematian"}, {"field": "peserta_bpjs_ketenagakerjaan", "operator": "eq", "value": "ya"}]}'::jsonb,
    'Pengajuan santunan Jaminan Kematian (JKM) dan pencairan saldo Jaminan Hari Tua (JHT) oleh ahli waris peserta BPJS Ketenagakerjaan (penerima upah maupun bukan penerima upah).',
    'Jika belum yakin apakah almarhum peserta BPJS Ketenagakerjaan, periksa kartu KPJ, slip gaji terakhir, aplikasi JMO, atau hubungi Layanan Masyarakat BPJS Ketenagakerjaan 175.'
  ),
  (
    'proc-kematian-ahli-waris-rekening',
    'kematian',
    'Arahan Awal Surat Keterangan Ahli Waris & Penutupan Rekening Bank',
    'kelurahan-malang',
    'offline',
    3,
    'Mengikuti ketentuan kelurahan/instansi terkait',
    NULL,
    '{"all": [{"field": "peristiwa", "operator": "eq", "value": "kematian"}]}'::jsonb,
    'Langkah prosedural awal mengurus Surat Keterangan Ahli Waris di kelurahan setempat sebagai pengantar pelaporan ke bank (pemblokiran/penutupan rekening almarhum) dan administrasi aset. Catatan: untuk sengketa atau penetapan pembagian waris, silakan merujuk ke Pengadilan Agama/Pengadilan Negeri atau Notaris/PPAT.',
    NULL
  )
ON CONFLICT (id) DO UPDATE SET
  peristiwa_id = EXCLUDED.peristiwa_id,
  nama = EXCLUDED.nama,
  instansi_id = EXCLUDED.instansi_id,
  kanal = EXCLUDED.kanal,
  estimasi_hari = EXCLUDED.estimasi_hari,
  biaya = EXCLUDED.biaya,
  tenggat_hari_dari_kejadian = EXCLUDED.tenggat_hari_dari_kejadian,
  kondisi_aktivasi = EXCLUDED.kondisi_aktivasi,
  deskripsi = EXCLUDED.deskripsi,
  petunjuk_tidak_tahu = EXCLUDED.petunjuk_tidak_tahu;

-- ============================================================================
-- 5. RELASI SYARAT & HASIL DOKUMEN (PEMBENTUK DAG)
-- ============================================================================
INSERT INTO prosedur_syarat (prosedur_id, dokumen_id, wajib, catatan) VALUES
  -- Tahap 1: Akta Kematian
  ('proc-kematian-akta', 'doc-surat-ket-kematian-awal', TRUE, 'Asli dari rumah sakit/dokter atau surat pengantar kematian dari kelurahan.'),
  ('proc-kematian-akta', 'doc-kk-lama', TRUE, 'Untuk verifikasi data kependudukan almarhum.'),
  ('proc-kematian-akta', 'doc-ktp-almarhum', FALSE, 'Dibawa bila fisik KTP-el almarhum masih ada.'),
  ('proc-kematian-akta', 'doc-ktp-pelapor-saksi', TRUE, 'Fotokopi KTP-el pelapor dan 2 orang saksi.'),

  -- Tahap 2: Pembaruan KK Baru (bergantung pada Akta Kematian)
  ('proc-kematian-kk-baru', 'doc-akta-kematian', TRUE, 'Dokumen keluaran dari langkah Penerbitan Akta Kematian.'),
  ('proc-kematian-kk-baru', 'doc-kk-lama', TRUE, 'Kartu Keluarga lama untuk diganti dengan KK terbaru.'),
  ('proc-kematian-kk-baru', 'doc-ktp-pelapor-saksi', TRUE, 'KTP-el anggota keluarga yang menjadi pemohon.'),

  -- Tahap 2 (paralel): Penonaktifan BPJS Kesehatan (bergantung pada Akta Kematian)
  ('proc-kematian-nonaktif-bpjs-kes', 'doc-akta-kematian', TRUE, 'Sebagai bukti resmi pelaporan peserta meninggal dunia.'),
  ('proc-kematian-nonaktif-bpjs-kes', 'doc-kartu-bpjs-kes', TRUE, 'Atau data nomor kepesertaan JKN almarhum.'),

  -- Tahap 3: Klaim PT TASPEN (bergantung pada Akta Kematian & KK Baru)
  ('proc-kematian-klaim-taspen', 'doc-akta-kematian', TRUE, 'Salinan resmi / legalisir sesuai ketentuan loket TASPEN.'),
  ('proc-kematian-klaim-taspen', 'doc-kk-baru', TRUE, 'Menunjukkan susunan keluarga/ahli waris terbaru.'),
  ('proc-kematian-klaim-taspen', 'doc-sk-pensiun-karip', TRUE, 'SK Pensiun/KARIP (untuk pensiunan PNS/guru) atau SK terakhir (untuk PNS aktif).'),
  ('proc-kematian-klaim-taspen', 'doc-buku-tabungan-ahli-waris', TRUE, 'Rekening tujuan transfer manfaat klaim.'),
  ('proc-kematian-klaim-taspen', 'doc-bukti-hubungan-ahli-waris', TRUE, 'Buku nikah (untuk pasangan) atau akta kelahiran (untuk anak/ahli waris).'),

  -- Tahap 3: Klaim BPJS Ketenagakerjaan (bergantung pada Akta Kematian & KK Baru)
  ('proc-kematian-klaim-bpjs-tk', 'doc-akta-kematian', TRUE, 'Kutipan Akta Kematian resmi dari Dukcapil.'),
  ('proc-kematian-klaim-bpjs-tk', 'doc-kk-baru', TRUE, 'Kartu Keluarga terbaru ahli waris.'),
  ('proc-kematian-klaim-bpjs-tk', 'doc-kartu-bpjs-tk', TRUE, 'Kartu peserta BPJS Ketenagakerjaan almarhum.'),
  ('proc-kematian-klaim-bpjs-tk', 'doc-buku-tabungan-ahli-waris', TRUE, 'Rekening aktif atas nama ahli waris penerima manfaat.'),
  ('proc-kematian-klaim-bpjs-tk', 'doc-bukti-hubungan-ahli-waris', TRUE, 'Dokumen pembuktian hubungan ahli waris dengan almarhum.'),

  -- Tahap 3: Arahan Awal Ahli Waris & Rekening Bank (bergantung pada Akta Kematian & KK Baru)
  ('proc-kematian-ahli-waris-rekening', 'doc-akta-kematian', TRUE, 'Syarat utama penerbitan surat keterangan ahli waris dan pelaporan ke bank.'),
  ('proc-kematian-ahli-waris-rekening', 'doc-kk-baru', TRUE, 'Kartu Keluarga mutakhir ahli waris.'),
  ('proc-kematian-ahli-waris-rekening', 'doc-ktp-pelapor-saksi', TRUE, 'KTP-el seluruh ahli waris yang hadir dan 2 orang saksi.'),
  ('proc-kematian-ahli-waris-rekening', 'doc-bukti-hubungan-ahli-waris', TRUE, 'Buku nikah/akta kelahiran ahli waris.')
ON CONFLICT (prosedur_id, dokumen_id) DO UPDATE SET
  wajib = EXCLUDED.wajib,
  catatan = EXCLUDED.catatan;

INSERT INTO prosedur_hasil (prosedur_id, dokumen_id) VALUES
  ('proc-kematian-akta', 'doc-akta-kematian'),
  ('proc-kematian-kk-baru', 'doc-kk-baru'),
  ('proc-kematian-nonaktif-bpjs-kes', 'doc-bukti-nonaktif-bpjs-kes'),
  ('proc-kematian-klaim-taspen', 'doc-bukti-klaim-taspen'),
  ('proc-kematian-klaim-bpjs-tk', 'doc-bukti-klaim-bpjs-tk'),
  ('proc-kematian-ahli-waris-rekening', 'doc-surat-ket-ahli-waris')
ON CONFLICT (prosedur_id, dokumen_id) DO NOTHING;

-- ============================================================================
-- 6. SUMBER RESMI & TANGGAL VERIFIKASI
-- ============================================================================
INSERT INTO sumber (id, prosedur_id, url, judul, tanggal_verifikasi, kurator) VALUES
  -- TODO: verifikasi tim — lengkapi tautan halaman pasal/SOP spesifik setelah konfirmasi ke Dispendukcapil Kota Malang
  (
    'src-kematian-akta-uu24',
    'proc-kematian-akta',
    'https://peraturan.bpk.go.id',
    'UU No. 24 Tahun 2013 tentang Perubahan atas UU No. 23 Tahun 2006 (Administrasi Kependudukan) & Perpres No. 96 Tahun 2018',
    '2026-12-11',
    'Tim UrusSekali'
  ),
  -- TODO: verifikasi tim — cek halaman SOP Akta Kematian & KK terbaru di portal Dispendukcapil Kota Malang
  (
    'src-kematian-kk-dukcapil',
    'proc-kematian-kk-baru',
    'https://dispendukcapil.malangkota.go.id',
    'Portal Layanan Administrasi Kependudukan Dispendukcapil Kota Malang (Pembaruan KK)',
    '2026-12-11',
    'Tim UrusSekali'
  ),
  -- TODO: verifikasi tim — verifikasi halaman prosedur penonaktifan peserta meninggal & batas waktu pelaporan di situs resmi BPJS Kesehatan
  (
    'src-kematian-bpjs-kes',
    'proc-kematian-nonaktif-bpjs-kes',
    'https://www.bpjs-kesehatan.go.id',
    'Informasi Layanan Kepesertaan BPJS Kesehatan (Penonaktifan Peserta Meninggal Dunia)',
    '2026-12-11',
    'Tim UrusSekali'
  ),
  -- TODO: verifikasi tim — verifikasi persyaratan klaim UDW/Askem/Pensiun Terusan terbaru di situs resmi PT TASPEN (PP No. 70 Tahun 2015 / perubahannya)
  (
    'src-kematian-taspen',
    'proc-kematian-klaim-taspen',
    'https://www.taspen.co.id',
    'Panduan Klaim Jaminan Kematian, Uang Duka Wafat & Pensiun Terusan PT TASPEN (Persero)',
    '2026-12-11',
    'Tim UrusSekali'
  ),
  -- TODO: verifikasi tim — verifikasi persyaratan terbaru klaim JKM & JHT di situs resmi BPJS Ketenagakerjaan
  (
    'src-kematian-bpjs-tk',
    'proc-kematian-klaim-bpjs-tk',
    'https://www.bpjsketenagakerjaan.go.id',
    'Panduan Klaim Jaminan Kematian (JKM) dan Jaminan Hari Tua (JHT) BPJS Ketenagakerjaan',
    '2026-12-11',
    'Tim UrusSekali'
  ),
  -- TODO: verifikasi tim — konfirmasi format & persyaratan Surat Keterangan Ahli Waris ke salah satu Kelurahan di Kota Malang
  (
    'src-kematian-ahli-waris',
    'proc-kematian-ahli-waris-rekening',
    'https://malangkota.go.id',
    'Informasi Layanan Administrasi Kelurahan Pemerintah Kota Malang (Pengantar Surat Keterangan Ahli Waris)',
    '2026-12-11',
    'Tim UrusSekali'
  )
ON CONFLICT (id) DO UPDATE SET
  prosedur_id = EXCLUDED.prosedur_id,
  url = EXCLUDED.url,
  judul = EXCLUDED.judul,
  tanggal_verifikasi = EXCLUDED.tanggal_verifikasi,
  kurator = EXCLUDED.kurator;
