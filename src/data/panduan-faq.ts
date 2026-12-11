// src/data/panduan-faq.ts
import { PeristiwaId } from '@/lib/rule-engine/types';

export interface ArtikelPanduan {
  id: string;
  peristiwa_id?: PeristiwaId;
  kategori: 'Kependudukan' | 'Kematian' | 'Pernikahan' | 'Kelahiran' | 'Pindah' | 'Privasi';
  judul: string;
  ringkasan: string;
  waktu_baca: string;
  poin_utama: string[];
  sumber: string;
}

export interface ItemFaq {
  id: string;
  kategori: 'Umum' | 'Administrasi' | 'Privasi & Keamanan' | 'Teknis';
  pertanyaan: string;
  jawaban: string;
}

export const PANDUAN_LIST: ArtikelPanduan[] = [
  {
    id: 'panduan-kematian',
    peristiwa_id: 'kematian',
    kategori: 'Kematian',
    judul: 'Alur Lengkap Pengurusan Dokumen Setelah Anggota Keluarga Wafat di Kota Malang',
    ringkasan:
      'Mengapa Akta Kematian harus diurus paling awal sebelum memperbarui KK, menonaktifkan BPJS, hingga mengklaim Taspen atau BPJS Ketenagakerjaan.',
    waktu_baca: '4 menit baca',
    poin_utama: [
      'Langkah pertama bergantung pada lokasi wafat: dari RS langsung mendapat Surat Keterangan Kematian medis; jika di rumah, minta pengantar RT/RW ke Kelurahan.',
      'Akta Kematian di Dispendukcapil Kota Malang (MPP Merdeka atau SIAPEL) gratis dan memiliki batas pelaporan 30 hari sejak tanggal kematian.',
      'Kutipan Akta Kematian dan KK terbaru adalah syarat pembuka untuk klaim PT Taspen (ASN) maupun BPJS Ketenagakerjaan (pekerja swasta).',
    ],
    sumber: 'Perpres No. 96 Tahun 2018 & Dispendukcapil Kota Malang',
  },
  {
    id: 'panduan-kelahiran',
    peristiwa_id: 'kelahiran',
    kategori: 'Kelahiran',
    judul: 'Paket 3-in-1 Kelahiran Anak di Kota Malang & Batas 28 Hari BPJS Bayi',
    ringkasan:
      'Cara mendapatkan Akta Kelahiran, pembaruan KK, dan KIA sekaligus lewat portal SIAPEL tanpa harus bolak-balik.',
    waktu_baca: '3 menit baca',
    poin_utama: [
      'Ajukan pencatatan kelahiran maksimal 60 hari sejak persalinan dengan formulir F-2.01 dan Surat Keterangan Lahir asli dari dokter/bidan/RS.',
      'Jika orang tua belum memiliki Buku Nikah/Akta Perkawinan resmi, sertakan SPTJM Kebenaran Data Pasangan Suami Istri (F-2.04) bertanda tangan 2 saksi.',
      'Daftarkan bayi ke BPJS Kesehatan maksimal 28 hari sejak lahir agar penjaminan tetap aktif sejak hari pertama.',
    ],
    sumber: 'Permendagri No. 108/2019 & Perpres No. 82/2018',
  },
  {
    id: 'panduan-pernikahan',
    peristiwa_id: 'pernikahan',
    kategori: 'Pernikahan',
    judul: 'Perbedaan Jalur KUA (SIMKAH) & Dukcapil serta Pembaruan Status KK',
    ringkasan:
      'Alur dari pengantar N1-N4 di kelurahan, rekomendasi numpang nikah beda domisili, hingga pemecahan KK pasangan baru.',
    waktu_baca: '4 menit baca',
    poin_utama: [
      'Pernikahan beragama Islam didaftarkan ke KUA melalui aplikasi SIMKAH minimal 10 hari kerja sebelum akad nikah.',
      'Pernikahan non-Islam dicatatkan di Dispendukcapil Kota Malang maksimal 60 hari setelah pemberkatan agama.',
      'Setelah Buku Nikah atau Akta Perkawinan terbit, ajukan pemecahan KK dan pembaruan status KTP-el agar data BPJS keluarga juga sinkron.',
    ],
    sumber: 'PMA No. 30 Tahun 2024 & Perpres No. 96 Tahun 2018',
  },
  {
    id: 'panduan-pindah',
    peristiwa_id: 'pindah',
    kategori: 'Pindah',
    judul: 'Syarat Pindah Datang ke Kota Malang, SKPWNI Keluar, dan Menumpang KK',
    ringkasan:
      'Pahami perbedaan pindah datang antar kota dengan mutasi alamat dalam Kota Malang agar dokumen diterima di loket pertama kali.',
    waktu_baca: '3 menit baca',
    poin_utama: [
      'Pindah antar kabupaten/kota wajib mengurus SKPWNI di daerah asal terlebih dahulu sebelum melapor ke Dispendukcapil daerah tujuan.',
      'Pindah antar kelurahan atau antar kecamatan sesama Kota Malang tidak memerlukan SKPWNI luar daerah, cukup formulir F-1.03.',
      'Bila menumpang alamat pada KK keluarga atau pemilik rumah kontrakan, siapkan Surat Pernyataan Tidak Keberatan bermaterai.',
    ],
    sumber: 'Permendagri No. 108/2019 & Portal SIAPEL Kota Malang',
  },
  {
    id: 'panduan-privasi-pdp',
    kategori: 'Privasi',
    judul: 'Bagaimana UrusSekali Melindungi Data Pribadi Warga (UU PDP)',
    ringkasan:
      'Prinsip minimisasi data: UrusSekali tidak pernah meminta atau menyimpan NIK, Nomor KK, maupun nama lengkap Anda di database.',
    waktu_baca: '2 menit baca',
    poin_utama: [
      'Guardrail penyaringan PII otomatis menyamarkan deretan angka 16 digit (NIK/KK), nomor telepon, dan nomor rekening sebelum cerita diproses AI.',
      'Seluruh penentuan prosedur, urutan ketergantungan dokumen, dan tenggat kalender dijalankan oleh Rule Engine deterministik tanpa AI menebak aturan.',
      'Draf isian Template Surat di browser diproses sepenuhnya di perangkat Anda sendiri.',
    ],
    sumber: 'Arsitektur Keamanan & UU Pelindungan Data Pribadi',
  },
];

export const FAQ_LIST: ItemFaq[] = [
  {
    id: 'faq-1',
    kategori: 'Umum',
    pertanyaan: 'Apakah UrusSekali resmi menerbitkan dokumen seperti Akta atau KK?',
    jawaban:
      'Tidak. UrusSekali adalah platform navigasi dan panduan terstruktur yang membantu Anda menyusun urutan langkah, daftar dokumen, tenggat resmi, lokasi kantor di Kota Malang, serta draf surat pendukung. Penerbitan dokumen resmi tetap dilakukan di instansi terkait seperti Dispendukcapil Kota Malang (SIAPEL / MPP Merdeka), KUA, BPJS, atau PT Taspen.',
  },
  {
    id: 'faq-2',
    kategori: 'Privasi & Keamanan',
    pertanyaan: 'Apakah saya harus memasukkan NIK, nomor KK, atau nama asli saya?',
    jawaban:
      'Tidak perlu. UrusSekali dirancang dengan prinsip minimisasi data sesuai UU PDP. Anda cukup menceritakan situasi secara umum tanpa menuliskan NIK atau nomor KK. Apabila tidak sengaja tertulis, sistem penyaring PII otomatis menyamarkannya terlebih dahulu sebelum diproses.',
  },
  {
    id: 'faq-3',
    kategori: 'Administrasi',
    pertanyaan: 'Bagaimana jika saya menjawab "Tidak tahu" pada salah satu pertanyaan klarifikasi?',
    jawaban:
      'Rule Engine UrusSekali tidak akan menghilangkan langkah tersebut secara diam-diam. Prosedur terkait tetap ditampilkan dengan status Kondisional beserta panduan cara memeriksa faktanya (misalnya cara cek status BPJS atau kepesertaan Taspen almarhum).',
  },
  {
    id: 'faq-4',
    kategori: 'Administrasi',
    pertanyaan: 'Mengapa urutan langkah di Peta Urusan dibagi menjadi Tahap 1, Tahap 2, dan seterusnya?',
    jawaban:
      'Setiap prosedur memiliki ketergantungan dokumen keluaran. Contohnya, Akta Kematian (Tahap 1) harus terbit lebih dahulu sebelum Anda bisa memperbarui Kartu Keluarga atau menonaktifkan BPJS (Tahap 2). Langkah di tahap yang sama dapat Anda kerjakan secara paralel.',
  },
  {
    id: 'faq-5',
    kategori: 'Umum',
    pertanyaan: 'Apakah UrusSekali bisa digunakan di luar Kota Malang?',
    jawaban:
      'Regulasi dasar adminduk (UU No. 24 Tahun 2013, Perpres No. 96 Tahun 2018, PMA No. 30 Tahun 2024) berlaku secara nasional. Namun pada rilis MVP saat ini, direktori alamat kantor fisik, jam layanan, dan integrasi portal daerah (SIAPEL) dikurasi khusus untuk wilayah Kota Malang.',
  },
  {
    id: 'faq-6',
    kategori: 'Teknis',
    pertanyaan: 'Bagaimana jika syarat di loket lapangan berbeda dengan yang tertulis di aplikasi?',
    jawaban:
      'Anda dapat menekan tombol "Lapor Perbedaan Syarat" langsung di bagian detail langkah. Laporan tersebut akan masuk ke antrean moderasi kurator untuk diverifikasi terhadap SOP instansi terbaru.',
  },
];
