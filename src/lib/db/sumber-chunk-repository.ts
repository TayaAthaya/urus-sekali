import { SEMUA_PROSEDUR_MALANG } from "@/lib/db/malang-curated-data";
import { getSupabaseAdminClient } from "@/lib/db/supabase-client";

export interface KontakInstansi {
  nama: string;
  alamat: string;
  jam_layanan: string;
  kontak: string;
  url_resmi: string;
  maps_url: string;
}

export interface SumberChunkRecord {
  chunk_id: string;
  sumber_id: string;
  prosedur_id: string;
  judul: string;
  url: string;
  tanggal_verifikasi: string;
  teks: string;
}

export interface SumberChunkMatch extends SumberChunkRecord {
  similarity: number;
}

export interface RetrieveSumberChunksOptions {
  prosedurId: string;
  query: string;
  queryEmbedding?: number[] | null;
  limit?: number;
}

export interface RetrieveSumberChunksResult {
  mode: "pgvector" | "local_tfidf";
  chunks: SumberChunkMatch[];
  maxScore: number;
}

const KONTAK_INSTANSI_BY_ID: Record<
  string,
  { kontak: string; url_resmi: string }
> = {
  "dukcapil-malang": {
    kontak: "Portal layanan Dispendukcapil Kota Malang (MPP Merdeka)",
    url_resmi: "https://dispendukcapil.malangkota.go.id",
  },
  "kelurahan-malang": {
    kontak: "Sekretariat Kantor Kelurahan setempat / Portal Pemkot Malang",
    url_resmi: "https://malangkota.go.id",
  },
  "kua-malang": {
    kontak: "KUA Kecamatan domisili / Portal SIMKAH Kemenag RI",
    url_resmi: "https://simkah4.kemenag.go.id",
  },
  "bpjs-kes-malang": {
    kontak: "Care Center 165 / Layanan PANDAWA BPJS Kesehatan",
    url_resmi: "https://www.bpjs-kesehatan.go.id",
  },
  "bpjs-tk-malang": {
    kontak: "Layanan Masyarakat BPJS Ketenagakerjaan 175",
    url_resmi: "https://www.bpjsketenagakerjaan.go.id",
  },
  "taspen-malang": {
    kontak: "Call Center PT TASPEN 1500919",
    url_resmi: "https://www.taspen.co.id",
  },
};

/**
 * Korpus potongan sumber resmi terkurasi untuk 16 prosedur Kota Malang.
 * Digunakan sebagai fallback deterministik saat Supabase/pgvector belum disetel di lokal.
 */
export const CURATED_SUMBER_CHUNKS_MALANG: SumberChunkRecord[] = [
  // 1. Kematian: Akta Kematian
  {
    chunk_id: "chunk-kematian-akta-1",
    sumber_id: "src-kematian-akta-uu24",
    prosedur_id: "proc-kematian-akta",
    judul: "UU No. 24 Tahun 2013 & Perpres No. 96 Tahun 2018",
    url: "https://peraturan.bpk.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Pelaporan kematian wajib dilaporkan keluarga atau pelapor ke Dispendukcapil Kota Malang paling lambat 30 hari sejak tanggal kematian agar diterbitkan Kutipan Akta Kematian. Seluruh layanan penerbitan Akta Kematian tidak dipungut biaya alias gratis (Rp 0).",
  },
  {
    chunk_id: "chunk-kematian-akta-2",
    sumber_id: "src-kematian-akta-uu24",
    prosedur_id: "proc-kematian-akta",
    judul: "UU No. 24 Tahun 2013 & Perpres No. 96 Tahun 2018",
    url: "https://peraturan.bpk.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Dokumen syarat penerbitan Akta Kematian meliputi Surat Keterangan Kematian dari rumah sakit, dokter, atau kelurahan, Kartu Keluarga (KK) asli, KTP-el asli almarhum jika masih ada, serta KTP-el pelapor dan 2 orang saksi. Pengajuan dapat dilakukan daring melalui portal Dispendukcapil atau datang ke loket MPP Merdeka dengan estimasi 1 hari kerja.",
  },

  // 2. Kematian: Pembaruan KK Baru
  {
    chunk_id: "chunk-kematian-kk-1",
    sumber_id: "src-kematian-kk-dukcapil",
    prosedur_id: "proc-kematian-kk-baru",
    judul: "Portal Layanan Dispendukcapil Kota Malang (Pembaruan KK)",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Setelah Kutipan Akta Kematian terbit, keluarga perlu mengurus pembaruan Kartu Keluarga (KK) baru di Dispendukcapil Kota Malang untuk menghapus nama anggota keluarga yang wafat dan memperbarui kepala keluarga bila diperlukan. Layanan pembaruan KK gratis (Rp 0) dengan estimasi selesai 1 hari kerja.",
  },
  {
    chunk_id: "chunk-kematian-kk-2",
    sumber_id: "src-kematian-kk-dukcapil",
    prosedur_id: "proc-kematian-kk-baru",
    judul: "Portal Layanan Dispendukcapil Kota Malang (Pembaruan KK)",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Berkas yang dibawa untuk pembaruan KK adalah Kutipan Akta Kematian, Kartu Keluarga (KK) asli lama, serta KTP-el pelapor dan 2 orang saksi. Pengurusan KK baru sebaiknya diajukan beriringan dengan pencatatan kematian di MPP Merdeka atau portal daring dalam batas waktu 30 hari.",
  },

  // 3. Kematian: Penonaktifan BPJS Kesehatan
  {
    chunk_id: "chunk-kematian-bpjs-kes-1",
    sumber_id: "src-kematian-bpjs-kes",
    prosedur_id: "proc-kematian-nonaktif-bpjs-kes",
    judul: "Informasi Layanan Kepesertaan BPJS Kesehatan",
    url: "https://www.bpjs-kesehatan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Kepesertaan BPJS Kesehatan anggota keluarga yang meninggal dunia perlu dilaporkan agar segera dinonaktifkan dan tagihan iuran bulanan peserta mandiri berhenti. Pelaporan penonaktifan gratis (Rp 0) dan disarankan selesai dalam 30 hari sejak tanggal meninggal.",
  },
  {
    chunk_id: "chunk-kematian-bpjs-kes-2",
    sumber_id: "src-kematian-bpjs-kes",
    prosedur_id: "proc-kematian-nonaktif-bpjs-kes",
    judul: "Informasi Layanan Kepesertaan BPJS Kesehatan",
    url: "https://www.bpjs-kesehatan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Pelaporan penonaktifan BPJS Kesehatan dapat dilakukan secara daring melalui layanan WhatsApp PANDAWA atau langsung di BPJS Kesehatan Kantor Cabang Malang (Jl. Tumenggung Suryo No. 44) dengan melampirkan Kutipan Akta Kematian dan kartu BPJS Kesehatan atau data kepesertaan JKN. Jika belum yakin status kepesertaan, hubungi Care Center 165.",
  },

  // 4. Kematian: Klaim PT TASPEN
  {
    chunk_id: "chunk-kematian-taspen-1",
    sumber_id: "src-kematian-taspen",
    prosedur_id: "proc-kematian-klaim-taspen",
    judul: "Panduan Klaim UDW, Askem & Pensiun Terusan PT TASPEN",
    url: "https://www.taspen.co.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Ahli waris dari ASN aktif atau pensiunan PNS, termasuk pensiunan guru PNS, berhak mengajukan klaim Jaminan Kematian, Uang Duka Wafat (UDW), Asuransi Kematian (Askem), dan pensiun terusan atau pensiun janda/duda/yatim di PT TASPEN Kantor Cabang Malang. Pengajuan klaim gratis (Rp 0) dengan estimasi proses sekitar 5 hari kerja dan batas pelaporan hingga 1 tahun (365 hari).",
  },
  {
    chunk_id: "chunk-kematian-taspen-2",
    sumber_id: "src-kematian-taspen",
    prosedur_id: "proc-kematian-klaim-taspen",
    judul: "Panduan Klaim UDW, Askem & Pensiun Terusan PT TASPEN",
    url: "https://www.taspen.co.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Syarat berkas klaim PT TASPEN mencakup Kutipan Akta Kematian, Kartu Keluarga (KK) terbaru, SK Pensiun atau Kartu Identitas Pensiun (KARIP), fotokopi buku tabungan aktif ahli waris, serta Buku Nikah atau Akta Kelahiran sebagai bukti hubungan ahli waris. Pengajuan bisa dimulai lewat layanan daring TASPEN atau langsung ke kantor cabang Polowijen, Blimbing, atau konfirmasi melalui Call Center 1500919.",
  },

  // 5. Kematian: Klaim BPJS Ketenagakerjaan
  {
    chunk_id: "chunk-kematian-bpjs-tk-1",
    sumber_id: "src-kematian-bpjs-tk",
    prosedur_id: "proc-kematian-klaim-bpjs-tk",
    judul: "Panduan Klaim JKM dan JHT BPJS Ketenagakerjaan",
    url: "https://www.bpjsketenagakerjaan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Ahli waris peserta BPJS Ketenagakerjaan yang meninggal dunia dapat mengajukan santunan Jaminan Kematian (JKM) dan pencairan saldo Jaminan Hari Tua (JHT) di BPJS Ketenagakerjaan Kantor Cabang Malang (Jl. Dr. Soetomo No. 1) atau melalui kanal layanan daring. Proses klaim gratis (Rp 0) dengan estimasi pencairan sekitar 7 hari kerja.",
  },
  {
    chunk_id: "chunk-kematian-bpjs-tk-2",
    sumber_id: "src-kematian-bpjs-tk",
    prosedur_id: "proc-kematian-klaim-bpjs-tk",
    judul: "Panduan Klaim JKM dan JHT BPJS Ketenagakerjaan",
    url: "https://www.bpjsketenagakerjaan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Dokumen yang perlu disiapkan untuk klaim JKM dan JHT meliputi Kutipan Akta Kematian, Kartu Keluarga (KK) terbaru, Kartu Peserta BPJS Ketenagakerjaan (KPJ) fisik atau digital dari aplikasi JMO, dan buku tabungan rekening ahli waris. Jika belum yakin kepesertaan, cek slip gaji terakhir, aplikasi JMO, atau hubungi Layanan Masyarakat 175.",
  },

  // 6. Kematian: Arahan Awal Surat Keterangan Ahli Waris & Rekening
  {
    chunk_id: "chunk-kematian-kelurahan-1",
    sumber_id: "src-kematian-kelurahan",
    prosedur_id: "proc-kematian-ahli-waris-rekening",
    judul: "Layanan Administrasi Kelurahan Pemerintah Kota Malang",
    url: "https://malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Langkah prosedural awal untuk pengurusan administrasi rekening bank almarhum adalah membuat Surat Keterangan Ahli Waris di Kantor Kelurahan sesuai domisili pada Kartu Keluarga di Kota Malang. Layanan dilakukan secara tatap muka di loket kelurahan pada hari kerja dengan estimasi 3 hari kerja.",
  },
  {
    chunk_id: "chunk-kematian-kelurahan-2",
    sumber_id: "src-kematian-kelurahan",
    prosedur_id: "proc-kematian-ahli-waris-rekening",
    judul: "Layanan Administrasi Kelurahan Pemerintah Kota Malang",
    url: "https://malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Berkas pengajuan Surat Keterangan Ahli Waris di kelurahan mencakup Kutipan Akta Kematian, Kartu Keluarga (KK) terbaru, KTP-el pelapor dan 2 orang saksi, serta Buku Nikah atau Akta Kelahiran untuk membuktikan hubungan keluarga. Surat ini bersifat pengantar administratif dan bukan putusan hukum pengadilan.",
  },

  // 7. Kelahiran: Akta Kelahiran
  {
    chunk_id: "chunk-kelahiran-akta-1",
    sumber_id: "src-kelahiran-akta",
    prosedur_id: "proc-kelahiran-akta",
    judul: "SOP Penerbitan Akta Kelahiran Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Pencatatan kelahiran bayi di Dispendukcapil Kota Malang dilaporkan paling lambat 60 hari sejak tanggal lahir untuk menerbitkan Kutipan Akta Kelahiran. Pengurusan Akta Kelahiran gratis (Rp 0) dengan estimasi 1 hari kerja dan bisa diajukan daring atau di loket MPP Merdeka.",
  },
  {
    chunk_id: "chunk-kelahiran-akta-2",
    sumber_id: "src-kelahiran-akta",
    prosedur_id: "proc-kelahiran-akta",
    judul: "SOP Penerbitan Akta Kelahiran Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Dokumen syarat pembuatan Akta Kelahiran meliputi Surat Keterangan Lahir dari rumah sakit atau bidan, Kartu Keluarga (KK) orang tua, dan Buku Nikah atau Akta Perkawinan orang tua.",
  },

  // 8. Kelahiran: Pembaruan KK
  {
    chunk_id: "chunk-kelahiran-kk-1",
    sumber_id: "src-kelahiran-kk",
    prosedur_id: "proc-kelahiran-kk-baru",
    judul: "SOP Pembaruan KK Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Penambahan NIK dan nama bayi baru lahir ke dalam Kartu Keluarga dilakukan di Dispendukcapil Kota Malang setelah atau bersamaan dengan pencatatan Akta Kelahiran dalam batas waktu 60 hari. Layanan gratis (Rp 0) dengan estimasi 1 hari kerja.",
  },
  {
    chunk_id: "chunk-kelahiran-kk-2",
    sumber_id: "src-kelahiran-kk",
    prosedur_id: "proc-kelahiran-kk-baru",
    judul: "SOP Pembaruan KK Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Syarat pembaruan Kartu Keluarga untuk penambahan anggota bayi adalah Kutipan Akta Kelahiran dan Kartu Keluarga (KK) orang tua asli.",
  },

  // 9. Kelahiran: KIA
  {
    chunk_id: "chunk-kelahiran-kia-1",
    sumber_id: "src-kelahiran-kia",
    prosedur_id: "proc-kelahiran-kia",
    judul: "SOP Penerbitan KIA Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Kartu Identitas Anak (KIA) untuk bayi atau anak usia di bawah 5 tahun diterbitkan gratis (Rp 0) oleh Dispendukcapil Kota Malang dengan estimasi 2 hari kerja. Syaratnya adalah Kutipan Akta Kelahiran dan Kartu Keluarga (KK) orang tua.",
  },

  // 10. Kelahiran: BPJS Bayi Baru Lahir
  {
    chunk_id: "chunk-kelahiran-bpjs-1",
    sumber_id: "src-kelahiran-bpjs",
    prosedur_id: "proc-kelahiran-bpjs-bayi",
    judul: "Pendaftaran Bayi Baru Lahir BPJS Kesehatan",
    url: "https://www.bpjs-kesehatan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Bayi baru lahir dari peserta JKN wajib didaftarkan ke BPJS Kesehatan paling lambat 28 hari sejak tanggal kelahiran. Pendaftaran dapat dilakukan lewat Mobile JKN, layanan PANDAWA, atau BPJS Kesehatan Cabang Malang tanpa biaya pendaftaran (Rp 0) dengan estimasi aktivasi 1 hari kerja.",
  },
  {
    chunk_id: "chunk-kelahiran-bpjs-2",
    sumber_id: "src-kelahiran-bpjs",
    prosedur_id: "proc-kelahiran-bpjs-bayi",
    judul: "Pendaftaran Bayi Baru Lahir BPJS Kesehatan",
    url: "https://www.bpjs-kesehatan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Dokumen pendaftaran bayi baru lahir ke BPJS Kesehatan adalah Kutipan Akta Kelahiran, Kartu Keluarga (KK) yang sudah memuat data bayi, dan Kartu BPJS Kesehatan orang tua. Jika ragu kepesertaan orang tua, cek melalui Mobile JKN atau Care Center 165.",
  },

  // 11. Pernikahan: KUA
  {
    chunk_id: "chunk-nikah-kua-1",
    sumber_id: "src-nikah-kua",
    prosedur_id: "proc-nikah-kua",
    judul: "Panduan Pencatatan Nikah SIMKAH Kemenag RI",
    url: "https://simkah4.kemenag.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Pencatatan pernikahan bagi warga beragama Islam dilakukan di KUA Kecamatan domisili dan dapat didaftarkan daring melalui portal SIMKAH. Biaya pencatatan nikah di kantor KUA pada jam kerja adalah gratis (Rp 0), sedangkan akad di luar kantor atau di luar jam kerja mengikuti tarif resmi negara.",
  },
  {
    chunk_id: "chunk-nikah-kua-2",
    sumber_id: "src-nikah-kua",
    prosedur_id: "proc-nikah-kua",
    judul: "Panduan Pencatatan Nikah SIMKAH Kemenag RI",
    url: "https://simkah4.kemenag.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Syarat utama pendaftaran nikah di KUA adalah Surat Pengantar Nikah (formulir N1 sampai N4) dari kelurahan setempat dan KTP-el kedua calon pengantin untuk penerbitan Buku Nikah resmi.",
  },

  // 12. Pernikahan: Non-Islam Dispendukcapil
  {
    chunk_id: "chunk-nikah-dukcapil-1",
    sumber_id: "src-nikah-dukcapil",
    prosedur_id: "proc-nikah-dukcapil",
    judul: "SOP Pencatatan Perkawinan Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Pencatatan perkawinan bagi pemeluk agama non-Islam dilakukan di Dispendukcapil Kota Malang paling lambat 60 hari sejak tanggal pemberkatan atau perkawinan agama. Layanan ini gratis (Rp 0) dengan estimasi penerbitan Kutipan Akta Perkawinan 2 hari kerja.",
  },
  {
    chunk_id: "chunk-nikah-dukcapil-2",
    sumber_id: "src-nikah-dukcapil",
    prosedur_id: "proc-nikah-dukcapil",
    judul: "SOP Pencatatan Perkawinan Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Dokumen yang dibawa untuk pencatatan perkawinan di Dispendukcapil adalah Surat Keterangan Pemberkatan atau Perkawinan dari pemuka agama serta KTP-el kedua calon pengantin.",
  },

  // 13. Pernikahan: Pembaruan KK & KTP-el
  {
    chunk_id: "chunk-nikah-kk-1",
    sumber_id: "src-nikah-kk",
    prosedur_id: "proc-nikah-kk-ktp",
    judul: "Pembaruan KK & KTP-el Pasca Pernikahan Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Setelah menikah, pasangan dapat mengurus pembuatan Kartu Keluarga (KK) baru dan pembaruan status kawin pada KTP-el di Dispendukcapil Kota Malang tanpa biaya alias gratis (Rp 0) dengan estimasi 2 hari kerja dalam batas 60 hari.",
  },
  {
    chunk_id: "chunk-nikah-kk-2",
    sumber_id: "src-nikah-kk",
    prosedur_id: "proc-nikah-kk-ktp",
    judul: "Pembaruan KK & KTP-el Pasca Pernikahan Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Berkas pembaruan KK dan KTP-el pasca pernikahan meliputi Buku Nikah resmi KUA atau Kutipan Akta Perkawinan serta KTP-el kedua pasangan.",
  },

  // 14. Pindah Domisili: SKPWNI
  {
    chunk_id: "chunk-pindah-skpwni-1",
    sumber_id: "src-pindah-skpwni",
    prosedur_id: "proc-pindah-skpwni",
    judul: "SOP Pindah Datang (SKPWNI) Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Untuk pindah domisili antar kabupaten atau antar kota, pemohon wajib mengurus Surat Keterangan Pindah WNI (SKPWNI) dari Dispendukcapil daerah asal terlebih dahulu. Pengurusan SKPWNI gratis (Rp 0) dengan estimasi 1 hari kerja dan disarankan dilaporkan dalam 30 hari.",
  },
  {
    chunk_id: "chunk-pindah-skpwni-2",
    sumber_id: "src-pindah-skpwni",
    prosedur_id: "proc-pindah-skpwni",
    judul: "SOP Pindah Datang (SKPWNI) Dispendukcapil Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Syarat pengurusan SKPWNI cukup membawa Kartu Keluarga (KK) asal dan KTP-el pemohon tanpa memerlukan surat pengantar RT/RW sesuai ketentuan layanan Dukcapil.",
  },

  // 15. Pindah Domisili: Pembaruan KK & KTP-el Alamat Baru
  {
    chunk_id: "chunk-pindah-kk-1",
    sumber_id: "src-pindah-kk",
    prosedur_id: "proc-pindah-kk-ktp",
    judul: "Pembaruan KK & KTP-el Pindah Alamat Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Warga yang pindah alamat ke atau di dalam Kota Malang perlu memperbarui Kartu Keluarga (KK) dan KTP-el di Dispendukcapil Kota Malang dalam 30 hari. Layanan gratis (Rp 0) dengan estimasi 2 hari kerja melalui portal daring atau loket MPP Merdeka.",
  },
  {
    chunk_id: "chunk-pindah-kk-2",
    sumber_id: "src-pindah-kk",
    prosedur_id: "proc-pindah-kk-ktp",
    judul: "Pembaruan KK & KTP-el Pindah Alamat Kota Malang",
    url: "https://dispendukcapil.malangkota.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Dokumen yang dibawa meliputi SKPWNI (khusus pindah antar kota), Kartu Keluarga (KK) asal, dan KTP-el pemohon.",
  },

  // 16. Pindah Domisili: Pemindahan Faskes BPJS Kesehatan
  {
    chunk_id: "chunk-pindah-bpjs-1",
    sumber_id: "src-pindah-bpjs",
    prosedur_id: "proc-pindah-faskes-bpjs",
    judul: "Panduan Perubahan Faskes BPJS Kesehatan",
    url: "https://www.bpjs-kesehatan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Peserta BPJS Kesehatan yang pindah alamat dapat memindahkan Fasilitas Kesehatan Tingkat Pertama (FKTP) ke klinik atau puskesmas terdekat dari domisili baru secara daring melalui aplikasi Mobile JKN. Layanan pindah faskes gratis (Rp 0) dengan proses cepat sekitar 1 hari.",
  },
  {
    chunk_id: "chunk-pindah-bpjs-2",
    sumber_id: "src-pindah-bpjs",
    prosedur_id: "proc-pindah-faskes-bpjs",
    judul: "Panduan Perubahan Faskes BPJS Kesehatan",
    url: "https://www.bpjs-kesehatan.go.id",
    tanggal_verifikasi: "2026-12-11",
    teks: "Siapkan KK dan KTP-el alamat baru serta akun Mobile JKN atau kartu BPJS Kesehatan aktif. Jika membutuhkan bantuan status kepesertaan, hubungi Care Center 165.",
  },
];

const STOPWORDS_ID = new Set<string>([
  "ada",
  "adalah",
  "agar",
  "akan",
  "anda",
  "apa",
  "apakah",
  "atau",
  "bagaimana",
  "bagi",
  "bahkan",
  "belum",
  "berapa",
  "bila",
  "bisa",
  "buat",
  "cara",
  "dalam",
  "dan",
  "dapat",
  "dari",
  "dengan",
  "di",
  "dimana",
  "hanya",
  "harus",
  "ingin",
  "ini",
  "itu",
  "jadi",
  "jika",
  "juga",
  "kalau",
  "kami",
  "kapan",
  "karena",
  "ke",
  "ketika",
  "kita",
  "lagi",
  "lain",
  "lebih",
  "mau",
  "masih",
  "melalui",
  "mengenai",
  "merupakan",
  "mohon",
  "oleh",
  "pada",
  "perlu",
  "pun",
  "saat",
  "saja",
  "sangat",
  "saya",
  "sebagai",
  "sebelum",
  "sehingga",
  "setelah",
  "siapa",
  "sudah",
  "supaya",
  "tanya",
  "tentang",
  "tersebut",
  "tidak",
  "tolong",
  "untuk",
  "ya",
  "yang",
]);

/**
 * Tokenisasi deterministik Bahasa Indonesia untuk pencarian TF-IDF lokal.
 */
export function tokenizeIndonesian(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    return [];
  }

  const rawTokens = cleaned.split(" ");
  const normalized: string[] = [];

  for (const raw of rawTokens) {
    if (raw.length < 2 || STOPWORDS_ID.has(raw)) {
      continue;
    }

    let token = raw;
    if (token.length > 5 && token.endsWith("nya")) {
      token = token.slice(0, -3);
    } else if (token.length > 5 && (token.endsWith("kah") || token.endsWith("lah"))) {
      token = token.slice(0, -3);
    }

    if (token.length >= 2 && !STOPWORDS_ID.has(token)) {
      normalized.push(token);
    }
  }

  return normalized;
}

function buildTfMap(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  const total = tokens.length || 1;
  const tf = new Map<string, number>();
  for (const [term, count] of counts.entries()) {
    tf.set(term, count / total);
  }
  return tf;
}

function computeIdfMap(corpus: SumberChunkRecord[]): Map<string, number> {
  const df = new Map<string, number>();
  const docCount = corpus.length || 1;

  for (const doc of corpus) {
    const uniqueTerms = new Set(tokenizeIndonesian(`${doc.judul} ${doc.teks}`));
    for (const term of uniqueTerms) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const idf = new Map<string, number>();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log((docCount + 1) / (count + 1)) + 1);
  }
  return idf;
}

const LOCAL_CORPUS_IDF = computeIdfMap(CURATED_SUMBER_CHUNKS_MALANG);

function cosineSimilarityTfIdf(
  queryTokens: string[],
  docTokens: string[],
  idfMap: Map<string, number>
): number {
  if (queryTokens.length === 0 || docTokens.length === 0) {
    return 0;
  }

  const queryTf = buildTfMap(queryTokens);
  const docTf = buildTfMap(docTokens);

  let dot = 0;
  let queryNormSq = 0;
  let docNormSq = 0;

  for (const [term, qTf] of queryTf.entries()) {
    const idf = idfMap.get(term) ?? 1.5;
    const qWeight = qTf * idf;
    queryNormSq += qWeight * qWeight;

    const dTf = docTf.get(term);
    if (dTf !== undefined) {
      const dWeight = dTf * idf;
      dot += qWeight * dWeight;
    }
  }

  for (const [term, dTf] of docTf.entries()) {
    const idf = idfMap.get(term) ?? 1.5;
    const dWeight = dTf * idf;
    docNormSq += dWeight * dWeight;
  }

  if (queryNormSq === 0 || docNormSq === 0) {
    return 0;
  }

  return dot / (Math.sqrt(queryNormSq) * Math.sqrt(docNormSq));
}

export function cosineSimilarityVectors(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function parsePgVector(value: unknown): number[] | null {
  if (Array.isArray(value) && value.every((item) => typeof item === "number")) {
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) {
      return null;
    }
    const nums = trimmed
      .slice(1, -1)
      .split(",")
      .map((part) => Number(part.trim()));
    if (nums.length > 0 && nums.every((n) => Number.isFinite(n))) {
      return nums;
    }
  }
  return null;
}

interface SupabaseSumberJoinRow {
  id: string;
  prosedur_id: string;
  judul: string;
  url: string;
  tanggal_verifikasi: string;
}

interface SupabaseSumberChunkRow {
  id: string;
  sumber_id: string;
  teks: string;
  embedding: unknown;
  sumber: SupabaseSumberJoinRow | SupabaseSumberJoinRow[] | null;
}

function unwrapSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) {
    return null;
  }
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function scoreLocalChunks(
  chunks: SumberChunkRecord[],
  query: string,
  limit: number
): RetrieveSumberChunksResult {
  const queryTokens = tokenizeIndonesian(query);
  const scored: SumberChunkMatch[] = chunks.map((chunk) => {
    const docTokens = tokenizeIndonesian(`${chunk.judul} ${chunk.teks}`);
    const similarity = cosineSimilarityTfIdf(
      queryTokens,
      docTokens,
      LOCAL_CORPUS_IDF
    );
    return {
      ...chunk,
      similarity,
    };
  });

  scored.sort((a, b) => b.similarity - a.similarity);
  const top = scored.slice(0, limit);
  const maxScore = top.length > 0 ? top[0].similarity : 0;

  return {
    mode: "local_tfidf",
    chunks: top,
    maxScore,
  };
}

/**
 * Mengambil seluruh potongan sumber resmi milik `prosedurId` untuk mode "Jelaskan".
 */
export async function getSumberChunksByProsedurId(
  prosedurId: string,
  limit = 4
): Promise<SumberChunkRecord[]> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return CURATED_SUMBER_CHUNKS_MALANG.filter(
      (chunk) => chunk.prosedur_id === prosedurId
    ).slice(0, limit);
  }

  const { data, error } = await supabase
    .from("sumber_chunk")
    .select(
      `
      id,
      sumber_id,
      teks,
      embedding,
      sumber!inner (
        id,
        prosedur_id,
        judul,
        url,
        tanggal_verifikasi
      )
    `
    )
    .eq("sumber.prosedur_id", prosedurId)
    .limit(limit);

  if (error) {
    throw new Error(`Gagal mengambil sumber_chunk dari Supabase: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as SupabaseSumberChunkRow[];
  const mapped = rows
    .map((row): SumberChunkRecord | null => {
      const sumber = unwrapSingle(row.sumber);
      if (!sumber) {
        return null;
      }
      return {
        chunk_id: row.id,
        sumber_id: row.sumber_id,
        prosedur_id: sumber.prosedur_id,
        judul: sumber.judul,
        url: sumber.url,
        tanggal_verifikasi: sumber.tanggal_verifikasi,
        teks: row.teks,
      };
    })
    .filter((item): item is SumberChunkRecord => item !== null);

  if (mapped.length > 0) {
    return mapped;
  }

  return CURATED_SUMBER_CHUNKS_MALANG.filter(
    (chunk) => chunk.prosedur_id === prosedurId
  ).slice(0, limit);
}

/**
 * Mengambil potongan sumber resmi relevan untuk `prosedurId` + `query`.
 * Memakai cosine similarity pgvector (768 dimensi) bila Supabase & queryEmbedding tersedia,
 * atau fallback deterministik TF-IDF berbasis token Bahasa Indonesia.
 */
export async function retrieveSumberChunks(
  options: RetrieveSumberChunksOptions
): Promise<RetrieveSumberChunksResult> {
  const limit = options.limit ?? 4;
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    const localChunks = CURATED_SUMBER_CHUNKS_MALANG.filter(
      (chunk) => chunk.prosedur_id === options.prosedurId
    );
    return scoreLocalChunks(localChunks, options.query, limit);
  }

  const { data, error } = await supabase
    .from("sumber_chunk")
    .select(
      `
      id,
      sumber_id,
      teks,
      embedding,
      sumber!inner (
        id,
        prosedur_id,
        judul,
        url,
        tanggal_verifikasi
      )
    `
    )
    .eq("sumber.prosedur_id", options.prosedurId);

  if (error) {
    throw new Error(`Gagal mencari sumber_chunk di Supabase: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as SupabaseSumberChunkRow[];
  if (rows.length === 0) {
    const localChunks = CURATED_SUMBER_CHUNKS_MALANG.filter(
      (chunk) => chunk.prosedur_id === options.prosedurId
    );
    return scoreLocalChunks(localChunks, options.query, limit);
  }

  const queryEmbedding = options.queryEmbedding;
  if (queryEmbedding && queryEmbedding.length === 768) {
    const vectorScored: SumberChunkMatch[] = [];
    for (const row of rows) {
      const sumber = unwrapSingle(row.sumber);
      const vec = parsePgVector(row.embedding);
      if (!sumber || !vec || vec.length !== 768) {
        continue;
      }
      vectorScored.push({
        chunk_id: row.id,
        sumber_id: row.sumber_id,
        prosedur_id: sumber.prosedur_id,
        judul: sumber.judul,
        url: sumber.url,
        tanggal_verifikasi: sumber.tanggal_verifikasi,
        teks: row.teks,
        similarity: cosineSimilarityVectors(queryEmbedding, vec),
      });
    }

    if (vectorScored.length > 0) {
      vectorScored.sort((a, b) => b.similarity - a.similarity);
      const top = vectorScored.slice(0, limit);
      return {
        mode: "pgvector",
        chunks: top,
        maxScore: top[0]?.similarity ?? 0,
      };
    }
  }

  // Fallback jika baris DB belum memiliki embedding vector(768)
  const records = rows
    .map((row): SumberChunkRecord | null => {
      const sumber = unwrapSingle(row.sumber);
      if (!sumber) {
        return null;
      }
      return {
        chunk_id: row.id,
        sumber_id: row.sumber_id,
        prosedur_id: sumber.prosedur_id,
        judul: sumber.judul,
        url: sumber.url,
        tanggal_verifikasi: sumber.tanggal_verifikasi,
        teks: row.teks,
      };
    })
    .filter((item): item is SumberChunkRecord => item !== null);

  return scoreLocalChunks(records, options.query, limit);
}

/**
 * Mengambil informasi kontak & tautan resmi instansi terkait suatu prosedur
 * untuk disertakan pada jawaban maupun pesan penolakan sopan.
 */
export async function getKontakInstansiByProsedurId(
  prosedurId: string
): Promise<KontakInstansi | null> {
  const localProsedur = SEMUA_PROSEDUR_MALANG.find(
    (item) => item.id === prosedurId
  );

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("prosedur")
      .select(
        `
        id,
        instansi (
          id,
          nama,
          alamat,
          jam_layanan,
          maps_url,
          kontak
        ),
        sumber (
          url
        )
      `
      )
      .eq("id", prosedurId)
      .maybeSingle();

    if (!error && data) {
      interface SupabaseKontakRow {
        instansi:
          | {
              id: string;
              nama: string;
              alamat: string;
              jam_layanan: string;
              maps_url: string;
              kontak: string | null;
            }
          | Array<{
              id: string;
              nama: string;
              alamat: string;
              jam_layanan: string;
              maps_url: string;
              kontak: string | null;
            }>
          | null;
        sumber: Array<{ url: string }> | null;
      }

      const typed = data as unknown as SupabaseKontakRow;
      const inst = unwrapSingle(typed.instansi);
      if (inst) {
        const fallbackInfo = KONTAK_INSTANSI_BY_ID[inst.id];
        return {
          nama: inst.nama,
          alamat: inst.alamat,
          jam_layanan: inst.jam_layanan,
          kontak:
            inst.kontak?.trim() ||
            fallbackInfo?.kontak ||
            "Hubungi loket informasi resmi instansi terkait",
          url_resmi:
            typed.sumber?.[0]?.url ||
            fallbackInfo?.url_resmi ||
            inst.maps_url,
          maps_url: inst.maps_url,
        };
      }
    }
  }

  if (!localProsedur) {
    return null;
  }

  const extra = KONTAK_INSTANSI_BY_ID[localProsedur.instansi.id];
  return {
    nama: localProsedur.instansi.nama,
    alamat: localProsedur.instansi.alamat,
    jam_layanan: localProsedur.instansi.jam_layanan,
    kontak:
      extra?.kontak ?? "Hubungi loket informasi resmi instansi terkait",
    url_resmi:
      extra?.url_resmi ??
      localProsedur.sumber[0]?.url ??
      localProsedur.instansi.maps_url,
    maps_url: localProsedur.instansi.maps_url,
  };
}
