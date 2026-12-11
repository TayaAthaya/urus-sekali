-- ============================================================================
-- SEED AWAL URUSSEKALI (KOTA MALANG MVP)
-- Jalankan setelah supabase/migrations/001_init_urussekali.sql
-- ============================================================================

INSERT INTO peristiwa (id, nama, deskripsi, ikon, urutan_tampil, aktif) VALUES
  ('kematian', 'Kematian Keluarga', 'Urutan resmi dari surat keterangan kematian, Akta Kematian, pembaruan KK, penonaktifan BPJS, hingga klaim JKM atau Taspen.', 'file-text', 1, TRUE),
  ('pernikahan', 'Pernikahan', 'Langkah pendaftaran nikah di KUA atau pencatatan di Dukcapil, rekomendasi pindah nikah, hingga pembaruan KK dan KTP-el.', 'heart-handshake', 2, TRUE),
  ('kelahiran', 'Kelahiran Anak', 'Paket penerbitan Akta Kelahiran, Kartu Identitas Anak (KIA), pembaruan KK, dan pendaftaran BPJS bayi baru lahir.', 'baby', 3, TRUE),
  ('pindah', 'Pindah Domisili', 'Panduan pindah datang ke Kota Malang, pindah keluar (SKPWNI), pindah antar kecamatan, dan pindah faskes BPJS.', 'map-pin', 4, TRUE)
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  deskripsi = EXCLUDED.deskripsi,
  urutan_tampil = EXCLUDED.urutan_tampil;

INSERT INTO instansi (id, nama, kategori, wilayah_kecamatan, alamat, jam_layanan, maps_url, kontak) VALUES
  ('dukcapil-malang', 'Dispendukcapil Kota Malang (MPP Merdeka)', 'dukcapil', NULL, 'Jl. Merdeka Timur, Kiduldalem, Kec. Klojen, Kota Malang 65119', 'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Mal+Pelayanan+Publik+Merdeka+Kota+Malang', 'Portal SIAPEL: dispendukcapil.malangkota.go.id'),
  ('kec-klojen', 'Kantor Kecamatan Klojen', 'kecamatan', 'Klojen', 'Jl. Surabaya No. 3, Sumbersari, Kec. Klojen, Kota Malang 65112', 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Klojen+Kota+Malang', '(0341) 556144'),
  ('kec-blimbing', 'Kantor Kecamatan Blimbing', 'kecamatan', 'Blimbing', 'Jl. Raden Intan Kav. 14, Polowijen, Kec. Blimbing, Kota Malang 65125', 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Blimbing+Kota+Malang', '(0341) 491330'),
  ('kec-kedungkandang', 'Kantor Kecamatan Kedungkandang', 'kecamatan', 'Kedungkandang', 'Jl. Mayjen Sungkono No. 59, Arjowinangun, Kec. Kedungkandang, Kota Malang 65132', 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Kedungkandang+Kota+Malang', 'kec-kedungkandang.malangkota.go.id'),
  ('kec-sukun', 'Kantor Kecamatan Sukun', 'kecamatan', 'Sukun', 'Jl. Keben No. 1, Bandungrejosari, Kec. Sukun, Kota Malang 65148', 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Sukun+Kota+Malang', '(0341) 801268'),
  ('kec-lowokwaru', 'Kantor Kecamatan Lowokwaru', 'kecamatan', 'Lowokwaru', 'Jl. Cengger Ayam I No. 12, Tulusrejo, Kec. Lowokwaru, Kota Malang 65141', 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Lowokwaru+Kota+Malang', '(0341) 493162'),
  ('kua-malang', 'Kantor Urusan Agama (KUA) / Kemenag Kota Malang', 'kua', NULL, 'Jl. Raden Panji Suroso No. 2, Polowijen, Kec. Blimbing, Kota Malang 65126', 'Senin - Kamis 07.30 - 16.00 WIB, Jumat 07.30 - 16.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Kantor+Kementerian+Agama+Kota+Malang', 'SIMKAH: simkah4.kemenag.go.id'),
  ('bpjs-kes-malang', 'BPJS Kesehatan Kantor Cabang Malang', 'bpjs', NULL, 'Jl. Tumenggung Suryo No. 44, Bunulrejo, Kec. Blimbing, Kota Malang 65126', 'Senin - Jumat 08.00 - 15.00 WIB', 'https://www.google.com/maps/search/?api=1&query=BPJS+Kesehatan+Cabang+Malang', '(0341) 493026 / Care Center 165'),
  ('bpjs-tk-malang', 'BPJS Ketenagakerjaan Cabang Malang', 'bpjs', NULL, 'Jl. Dr. Soetomo No. 1, Klojen, Kec. Klojen, Kota Malang 65111', 'Senin - Jumat 08.00 - 15.30 WIB', 'https://www.google.com/maps/search/?api=1&query=BPJS+Ketenagakerjaan+Cabang+Malang', '(0341) 354450 / Layanan 175'),
  ('taspen-malang', 'PT TASPEN (Persero) Kantor Cabang Malang', 'taspen', NULL, 'Jl. Raden Intan, Polowijen, Kec. Blimbing, Kota Malang 65126', 'Senin - Jumat 08.00 - 15.00 WIB', 'https://www.google.com/maps/search/?api=1&query=PT+Taspen+Cabang+Malang', '(0341) 495633 / 1500919'),
  ('kelurahan-malang', 'Kantor Kelurahan Domisili Setempat (Kota Malang)', 'kelurahan', NULL, '57 Kantor Kelurahan se-Kota Malang', 'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB', 'https://www.google.com/maps/search/?api=1&query=Kantor+Kelurahan+Kota+Malang', 'Sekretariat kelurahan domisili')
ON CONFLICT (id) DO UPDATE SET
  nama = EXCLUDED.nama,
  alamat = EXCLUDED.alamat,
  jam_layanan = EXCLUDED.jam_layanan,
  kontak = EXCLUDED.kontak;

INSERT INTO sumber (id, judul, instansi_penerbit, nomor_peraturan, tautan_resmi, tanggal_verifikasi) VALUES
  ('sumber-uu-24-2013', 'UU No. 24 Tahun 2013 tentang Administrasi Kependudukan', 'Pemerintah RI (JDIH BPK)', 'UU 24/2013', 'https://peraturan.bpk.go.id', '2026-12-01'),
  ('sumber-perpres-96-2018', 'Perpres No. 96 Tahun 2018 tentang Persyaratan dan Tata Cara Pendaftaran Penduduk dan Pencatatan Sipil', 'Sekretariat Kabinet RI (JDIH BPK)', 'Perpres 96/2018', 'https://peraturan.bpk.go.id', '2026-12-01'),
  ('sumber-permendagri-108-2019', 'Permendagri No. 108 & 109 Tahun 2019 tentang Pelaksanaan Perpres 96/2018 dan Formulir Adminduk', 'Kementerian Dalam Negeri RI (JDIH BPK)', 'Permendagri 108/2019', 'https://peraturan.bpk.go.id', '2026-12-01'),
  ('sumber-siapel-malang', 'Portal Layanan Adminduk SIAPEL Dispendukcapil Kota Malang', 'Dispendukcapil Kota Malang', 'SOP Kota Malang', 'https://dispendukcapil.malangkota.go.id', '2026-12-05'),
  ('sumber-pma-30-2024', 'Peraturan Menteri Agama No. 30 Tahun 2024 tentang Pencatatan Pernikahan', 'Kementerian Agama RI (JDIH BPK)', 'PMA 30/2024', 'https://peraturan.bpk.go.id', '2026-12-01'),
  ('sumber-perpres-82-2018', 'Perpres No. 82 Tahun 2018 (beserta perubahan Perpres 59/2024) tentang Jaminan Kesehatan', 'Pemerintah RI / BPJS Kesehatan', 'Perpres 82/2018', 'https://peraturan.bpk.go.id', '2026-12-01'),
  ('sumber-pp-70-2015', 'PP No. 70 Tahun 2015 (beserta perubahan PP 66/2017) tentang JKK dan JKM bagi ASN', 'Pemerintah RI / PT TASPEN', 'PP 70/2015', 'https://peraturan.bpk.go.id', '2026-12-01')
ON CONFLICT (id) DO NOTHING;

INSERT INTO dokumen (id, nama, keterangan, format_dokumen) VALUES
  ('doc-surat-ket-kematian-awal', 'Surat Keterangan Kematian RS/Kelurahan', 'Asli dari dokter/rumah sakit atau kelurahan', 'Asli'),
  ('doc-kk-lama', 'Kartu Keluarga (KK) Asli', 'KK keluarga yang mencantumkan data sebelumnya', 'Asli'),
  ('doc-ktp-almarhum', 'KTP-el Asli Almarhum', 'Diserahkan untuk penonaktifan fisik', 'Asli'),
  ('doc-ktp-pelapor', 'KTP-el Pelapor & 2 Saksi', 'Fotokopi KTP pelapor dan dua orang saksi', 'Asli & Fotokopi'),
  ('doc-akta-kematian', 'Kutipan Akta Kematian', 'Dokumen elektronik bertanda tangan elektronik (TTE)', 'PDF/Cetak'),
  ('doc-kk-baru', 'Kartu Keluarga (KK) Terbaru', 'KK mutakhir bertanda tangan elektronik Dukcapil', 'PDF/Cetak'),
  ('doc-sk-pensiun', 'SK Pensiun / KARIP & Buku Tabungan Ahli Waris', 'Dokumen kepesertaan Taspen dan rekening penerima manfaat', 'Asli & Fotokopi'),
  ('doc-cair-taspen', 'Bukti Pencairan JKM & SK Pensiun Janda/Duda', 'Pencairan manfaat dan penetapan pensiun terusan', 'Dokumen Resmi'),
  ('doc-kartu-bpjs', 'Kartu BPJS Kesehatan / NIK Peserta', 'Nomor kepesertaan atau identitas peserta JKN', 'Kartu/Data'),
  ('doc-bukti-nonaktif-bpjs', 'Bukti Penonaktifan Kepesertaan JKN', 'Konfirmasi status nonaktif dari PANDAWA atau loket', 'Digital/Resi')
ON CONFLICT (id) DO NOTHING;

INSERT INTO prosedur (id, peristiwa_id, instansi_id, nama, ringkasan, kanal, tautan_online, estimasi_hari, biaya, tenggat_hari_dari_kejadian, kondisi_aktivasi, kondisi_tidak_tahu_hint, wajib) VALUES
  ('proc-akta-kematian', 'kematian', 'dukcapil-malang', 'Penerbitan Akta Kematian', 'Pencatatan kematian resmi di Dispendukcapil Kota Malang melalui loket MPP Merdeka atau portal daring SIAPEL.', 'hybrid', 'https://dispendukcapil.malangkota.go.id', 1, 'Gratis (Rp 0)', 30, '{"all": []}'::jsonb, NULL, TRUE),
  ('proc-update-kk-kematian', 'kematian', 'dukcapil-malang', 'Pembaruan Kartu Keluarga (KK) Baru', 'Penghapusan data anggota keluarga yang wafat dan penyesuaian kepala keluarga baru bila diperlukan.', 'hybrid', 'https://dispendukcapil.malangkota.go.id', 1, 'Gratis (Rp 0)', 30, '{"all": []}'::jsonb, NULL, TRUE),
  ('proc-nonaktif-bpjs-kes', 'kematian', 'bpjs-kes-malang', 'Penonaktifan Kepesertaan BPJS Kesehatan', 'Pelaporan peserta meninggal dunia agar kepesertaan JKN-KIS dinonaktifkan dan iuran mandiri tidak terus ditagih.', 'hybrid', 'https://www.bpjs-kesehatan.go.id', 1, 'Gratis (Rp 0)', 30, '{"field": "kepesertaan_bpjs", "op": "in", "value": ["pbi", "mandiri"]}'::jsonb, 'Cek status kepesertaan lewat Care Center 165 atau PANDAWA.', TRUE),
  ('proc-klaim-taspen', 'kematian', 'taspen-malang', 'Klaim Jaminan Kematian & Pensiun Terusan (Taspen)', 'Pengajuan Uang Duka Wafat, Asuransi Kematian, dan Pensiun Terusan bagi ahli waris ASN/Pensiunan PNS.', 'hybrid', 'https://tos.taspen.co.id', 5, 'Gratis (Rp 0)', 365, '{"field": "status_kerja", "op": "eq", "value": "pns"}'::jsonb, 'Periksa SK Pensiun, Karip, atau Kartu Taspen almarhum.', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO prosedur_syarat (prosedur_id, dokumen_id, wajib) VALUES
  ('proc-akta-kematian', 'doc-surat-ket-kematian-awal', TRUE),
  ('proc-akta-kematian', 'doc-kk-lama', TRUE),
  ('proc-update-kk-kematian', 'doc-akta-kematian', TRUE),
  ('proc-update-kk-kematian', 'doc-kk-lama', TRUE),
  ('proc-nonaktif-bpjs-kes', 'doc-akta-kematian', TRUE),
  ('proc-nonaktif-bpjs-kes', 'doc-kartu-bpjs', TRUE),
  ('proc-klaim-taspen', 'doc-akta-kematian', TRUE),
  ('proc-klaim-taspen', 'doc-kk-baru', TRUE),
  ('proc-klaim-taspen', 'doc-sk-pensiun', TRUE)
ON CONFLICT (prosedur_id, dokumen_id) DO NOTHING;

INSERT INTO prosedur_hasil (prosedur_id, dokumen_id) VALUES
  ('proc-akta-kematian', 'doc-akta-kematian'),
  ('proc-update-kk-kematian', 'doc-kk-baru'),
  ('proc-nonaktif-bpjs-kes', 'doc-bukti-nonaktif-bpjs'),
  ('proc-klaim-taspen', 'doc-cair-taspen')
ON CONFLICT (prosedur_id, dokumen_id) DO NOTHING;
