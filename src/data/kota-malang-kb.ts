// src/data/kota-malang-kb.ts
import {
  DefinisiProsedur,
  PeristiwaId,
  PertanyaanKlarifikasi,
  SumberReferensi,
} from '@/lib/rule-engine/types';

export interface InfoPeristiwa {
  id: PeristiwaId;
  nama: string;
  labelSingkat: string;
  deskripsi: string;
  contohCerita: string;
  urutan_tampil: number;
}

export interface InfoInstansi {
  id: string;
  nama: string;
  kategori: 'dukcapil' | 'kecamatan' | 'kua' | 'bpjs' | 'taspen' | 'kelurahan';
  wilayah_kecamatan: string | null;
  alamat: string;
  jam_layanan: string;
  maps_url: string;
  kontak: string;
  layanan_unggulan: string[];
  koordinat: { lat: number; lng: number };
}

export const PERISTIWA_LIST: InfoPeristiwa[] = [
  {
    id: 'kematian',
    nama: 'Kematian Keluarga',
    labelSingkat: 'Meninggal Dunia',
    deskripsi:
      'Urutan resmi dari surat keterangan kematian, Akta Kematian, pembaruan KK, penonaktifan BPJS, hingga klaim JKM atau Taspen.',
    contohCerita:
      'Ayah saya pensiunan PNS meninggal minggu lalu di RS Saiful Anwar, domisili Lowokwaru.',
    urutan_tampil: 1,
  },
  {
    id: 'pernikahan',
    nama: 'Pernikahan',
    labelSingkat: 'Menikah',
    deskripsi:
      'Langkah pendaftaran nikah di KUA atau pencatatan di Dukcapil, rekomendasi pindah nikah, hingga pembaruan KK dan KTP-el.',
    contohCerita:
      'Saya baru menikah secara Islam di KUA Klojen dan pasangan saya berasal dari luar Malang.',
    urutan_tampil: 2,
  },
  {
    id: 'kelahiran',
    nama: 'Kelahiran Anak',
    labelSingkat: 'Melahirkan',
    deskripsi:
      'Paket penerbitan Akta Kelahiran, Kartu Identitas Anak (KIA), pembaruan KK, dan pendaftaran BPJS bayi baru lahir.',
    contohCerita:
      'Anak pertama kami baru lahir 5 hari lalu di rumah sakit di Kecamatan Blimbing dan kami peserta BPJS aktif.',
    urutan_tampil: 3,
  },
  {
    id: 'pindah',
    nama: 'Pindah Domisili',
    labelSingkat: 'Pindah Domisili',
    deskripsi:
      'Panduan pindah datang ke Kota Malang, pindah keluar (SKPWNI), pindah antar kecamatan, dan pindah faskes BPJS.',
    contohCerita:
      'Saya baru menikah dan mau pindah datang ke Kecamatan Sukun Kota Malang, saat ini menumpang KK keluarga.',
    urutan_tampil: 4,
  },
];

export const KECAMATAN_MALANG = [
  'Klojen',
  'Blimbing',
  'Kedungkandang',
  'Sukun',
  'Lowokwaru',
] as const;

export const INSTANSI_LIST: InfoInstansi[] = [
  {
    id: 'dukcapil-malang',
    nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    kategori: 'dukcapil',
    wilayah_kecamatan: null,
    alamat: 'Jl. Merdeka Timur, Kiduldalem, Kec. Klojen, Kota Malang 65119',
    jam_layanan: 'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Mal+Pelayanan+Publik+Merdeka+Kota+Malang',
    kontak: 'Portal SIAPEL: dispendukcapil.malangkota.go.id',
    layanan_unggulan: [
      'Akta Kematian & Akta Kelahiran',
      'Pembaruan Kartu Keluarga (KK) & KTP-el',
      'Surat Keterangan Pindah WNI (SKPWNI)',
      'Kartu Identitas Anak (KIA)',
    ],
    koordinat: { lat: -7.98261, lng: 112.63081 },
  },
  {
    id: 'kec-klojen',
    nama: 'Kantor Kecamatan Klojen',
    kategori: 'kecamatan',
    wilayah_kecamatan: 'Klojen',
    alamat: 'Jl. Surabaya No. 3, Sumbersari, Kec. Klojen, Kota Malang 65112',
    jam_layanan: 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Klojen+Kota+Malang',
    kontak: '(0341) 556144',
    layanan_unggulan: [
      'Layanan terpadu adminduk tingkat kecamatan',
      'Legalisasi pengantar dokumen warga Klojen',
    ],
    koordinat: { lat: -7.97639, lng: 112.62944 },
  },
  {
    id: 'kec-blimbing',
    nama: 'Kantor Kecamatan Blimbing',
    kategori: 'kecamatan',
    wilayah_kecamatan: 'Blimbing',
    alamat: 'Jl. Raden Intan Kav. 14, Polowijen, Kec. Blimbing, Kota Malang 65125',
    jam_layanan: 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Blimbing+Kota+Malang',
    kontak: '(0341) 491330',
    layanan_unggulan: [
      'Pelayanan administrasi penduduk Kecamatan Blimbing',
      'Verifikasi berkas domisili dan surat keterangan',
    ],
    koordinat: { lat: -7.9345, lng: 112.658 },
  },
  {
    id: 'kec-kedungkandang',
    nama: 'Kantor Kecamatan Kedungkandang',
    kategori: 'kecamatan',
    wilayah_kecamatan: 'Kedungkandang',
    alamat:
      'Jl. Mayjen Sungkono No. 59, Arjowinangun, Kec. Kedungkandang, Kota Malang 65132',
    jam_layanan: 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Kedungkandang+Kota+Malang',
    kontak: 'Portal kec-kedungkandang.malangkota.go.id',
    layanan_unggulan: [
      'Pelayanan administrasi kependudukan Kedungkandang',
      'Penerbitan surat keterangan dan legalisasi wilayah',
    ],
    koordinat: { lat: -8.00556, lng: 112.65556 },
  },
  {
    id: 'kec-sukun',
    nama: 'Kantor Kecamatan Sukun',
    kategori: 'kecamatan',
    wilayah_kecamatan: 'Sukun',
    alamat: 'Jl. Keben No. 1, Bandungrejosari, Kec. Sukun, Kota Malang 65148',
    jam_layanan: 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Sukun+Kota+Malang',
    kontak: '(0341) 801268',
    layanan_unggulan: [
      'Pelayanan administrasi penduduk Kecamatan Sukun',
      'Pencatatan dan verifikasi surat domisili',
    ],
    koordinat: { lat: -8.005, lng: 112.61861 },
  },
  {
    id: 'kec-lowokwaru',
    nama: 'Kantor Kecamatan Lowokwaru',
    kategori: 'kecamatan',
    wilayah_kecamatan: 'Lowokwaru',
    alamat: 'Jl. Cengger Ayam I No. 12, Tulusrejo, Kec. Lowokwaru, Kota Malang 65141',
    jam_layanan: 'Senin - Kamis 08.00 - 15.30 WIB, Jumat 08.00 - 14.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Kantor+Kecamatan+Lowokwaru+Kota+Malang',
    kontak: '(0341) 493162',
    layanan_unggulan: [
      'Pelayanan administrasi penduduk Kecamatan Lowokwaru',
      'Koordinasi dokumen kelurahan wilayah Lowokwaru',
    ],
    koordinat: { lat: -7.94611, lng: 112.63028 },
  },
  {
    id: 'kua-malang',
    nama: 'Kantor Urusan Agama (KUA) / Kemenag Kota Malang',
    kategori: 'kua',
    wilayah_kecamatan: null,
    alamat:
      'Kemenag Kota Malang: Jl. Raden Panji Suroso No. 2, Polowijen, Kec. Blimbing, Kota Malang 65126 (KUA tersebar di 5 kecamatan)',
    jam_layanan: 'Senin - Kamis 07.30 - 16.00 WIB, Jumat 07.30 - 16.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Kantor+Kementerian+Agama+Kota+Malang',
    kontak: 'Pendaftaran daring via SIMKAH Kemenag (simkah4.kemenag.go.id)',
    layanan_unggulan: [
      'Pendaftaran kehendak nikah (SIMKAH)',
      'Pemeriksaan berkas N1-N4 & rekomendasi numpang nikah',
      'Penerbitan Buku Nikah resmi',
    ],
    koordinat: { lat: -7.9325, lng: 112.653 },
  },
  {
    id: 'bpjs-kes-malang',
    nama: 'BPJS Kesehatan Kantor Cabang Malang',
    kategori: 'bpjs',
    wilayah_kecamatan: null,
    alamat: 'Jl. Tumenggung Suryo No. 44, Bunulrejo, Kec. Blimbing, Kota Malang 65126',
    jam_layanan: 'Senin - Jumat 08.00 - 15.00 WIB (PANDAWA 08.00 - 15.00 WIB)',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=BPJS+Kesehatan+Cabang+Malang',
    kontak: '(0341) 493026 / 486044 · Care Center 165',
    layanan_unggulan: [
      'Penonaktifan peserta meninggal dunia',
      'Pendaftaran bayi baru lahir JKN-KIS',
      'Mutasi data keluarga & pindah Fasilitas Kesehatan Tingkat Pertama',
    ],
    koordinat: { lat: -7.9718, lng: 112.6395 },
  },
  {
    id: 'bpjs-tk-malang',
    nama: 'BPJS Ketenagakerjaan Cabang Malang',
    kategori: 'bpjs',
    wilayah_kecamatan: null,
    alamat: 'Jl. Dr. Soetomo No. 1, Klojen, Kec. Klojen, Kota Malang 65111',
    jam_layanan: 'Senin - Jumat 08.00 - 15.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=BPJS+Ketenagakerjaan+Cabang+Malang',
    kontak: '(0341) 354450 / 367507 · Layanan 175',
    layanan_unggulan: [
      'Klaim Jaminan Kematian (JKM)',
      'Klaim Jaminan Hari Tua (JHT) ahli waris',
      'Beasiswa anak peserta meninggal dunia',
    ],
    koordinat: { lat: -7.9722, lng: 112.6315 },
  },
  {
    id: 'taspen-malang',
    nama: 'PT TASPEN (Persero) Kantor Cabang Malang',
    kategori: 'taspen',
    wilayah_kecamatan: null,
    alamat: 'Jl. Raden Intan, Polowijen, Kec. Blimbing, Kota Malang 65126',
    jam_layanan: 'Senin - Jumat 08.00 - 15.00 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=PT+Taspen+Cabang+Malang',
    kontak: '(0341) 495633 · Call Center 1500919',
    layanan_unggulan: [
      'Klaim Asuransi Kematian & Uang Duka Wafat (UDW)',
      'Pengajuan Pensiun Terusan & Pensiun Janda/Duda ASN',
    ],
    koordinat: { lat: -7.93328, lng: 112.6594 },
  },
  {
    id: 'kelurahan-malang',
    nama: 'Kantor Kelurahan Domisili Setempat (Kota Malang)',
    kategori: 'kelurahan',
    wilayah_kecamatan: null,
    alamat: 'Kantor Kelurahan sesuai domisili KTP/KK di 57 kelurahan se-Kota Malang',
    jam_layanan: 'Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=Kantor+Kelurahan+Kota+Malang',
    kontak: 'Hubungi ketua RT/RW atau sekretariat kelurahan setempat',
    layanan_unggulan: [
      'Surat Keterangan Kematian (jika wafat di rumah)',
      'Pengantar Nikah (Model N1-N4)',
      'Surat Keterangan Domisili / Pengantar berkas awal',
    ],
    koordinat: { lat: -7.9778, lng: 112.6338 },
  },
];

export const SUMBER_RESMI: Record<string, SumberReferensi> = {
  uu24_2013: {
    id: 'sumber-uu-24-2013',
    judul: 'UU No. 24 Tahun 2013 tentang Administrasi Kependudukan',
    instansi_penerbit: 'Pemerintah RI (JDIH BPK)',
    nomor_peraturan: 'UU 24/2013',
    tautan_resmi: 'https://peraturan.bpk.go.id',
    tanggal_verifikasi: '2026-12-01',
  },
  perpres96_2018: {
    id: 'sumber-perpres-96-2018',
    judul:
      'Perpres No. 96 Tahun 2018 tentang Persyaratan dan Tata Cara Pendaftaran Penduduk dan Pencatatan Sipil',
    instansi_penerbit: 'Sekretariat Kabinet RI (JDIH BPK)',
    nomor_peraturan: 'Perpres 96/2018',
    tautan_resmi: 'https://peraturan.bpk.go.id',
    tanggal_verifikasi: '2026-12-01',
  },
  permendagri108_2019: {
    id: 'sumber-permendagri-108-2019',
    judul:
      'Permendagri No. 108 & 109 Tahun 2019 tentang Pelaksanaan Perpres 96/2018 dan Formulir Adminduk',
    instansi_penerbit: 'Kementerian Dalam Negeri RI (JDIH BPK)',
    nomor_peraturan: 'Permendagri 108/2019',
    tautan_resmi: 'https://peraturan.bpk.go.id',
    tanggal_verifikasi: '2026-12-01',
  },
  siapel_malang: {
    id: 'sumber-siapel-malang',
    judul: 'Portal Layanan Adminduk SIAPEL Dispendukcapil Kota Malang',
    instansi_penerbit: 'Dispendukcapil Kota Malang',
    nomor_peraturan: 'SOP Layanan Kota Malang',
    tautan_resmi: 'https://dispendukcapil.malangkota.go.id',
    tanggal_verifikasi: '2026-12-05',
  },
  pma30_2024: {
    id: 'sumber-pma-30-2024',
    judul: 'Peraturan Menteri Agama No. 30 Tahun 2024 tentang Pencatatan Pernikahan',
    instansi_penerbit: 'Kementerian Agama RI (JDIH BPK)',
    nomor_peraturan: 'PMA 30/2024',
    tautan_resmi: 'https://peraturan.bpk.go.id',
    tanggal_verifikasi: '2026-12-01',
  },
  perpres82_2018: {
    id: 'sumber-perpres-82-2018',
    judul:
      'Perpres No. 82 Tahun 2018 (beserta perubahan Perpres No. 59 Tahun 2024) tentang Jaminan Kesehatan',
    instansi_penerbit: 'Pemerintah RI / BPJS Kesehatan',
    nomor_peraturan: 'Perpres 82/2018',
    tautan_resmi: 'https://peraturan.bpk.go.id',
    tanggal_verifikasi: '2026-12-01',
  },
  pp70_2015: {
    id: 'sumber-pp-70-2015',
    judul:
      'PP No. 70 Tahun 2015 (beserta perubahan PP No. 66 Tahun 2017) tentang JKK dan JKM bagi ASN',
    instansi_penerbit: 'Pemerintah RI / PT TASPEN',
    nomor_peraturan: 'PP 70/2015',
    tautan_resmi: 'https://peraturan.bpk.go.id',
    tanggal_verifikasi: '2026-12-01',
  },
};

export const PERTANYAAN_PER_PERISTIWA: Record<
  PeristiwaId,
  PertanyaanKlarifikasi[]
> = {
  kematian: [
    {
      field: 'tempat_meninggal',
      pertanyaan: 'Di mana almarhum/almarhumah wafat',
      petunjuk:
        'Menentukan apakah keluarga perlu mengurus surat keterangan kematian dari kelurahan terlebih dahulu.',
      opsi: [
        { value: 'faskes', label: 'Rumah Sakit / Puskesmas / Faskes' },
        { value: 'rumah', label: 'Di rumah / luar fasilitas kesehatan' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'status_kerja',
      pertanyaan: 'Apa status pekerjaan atau pensiun almarhum/almarhumah',
      petunjuk:
        'Menentukan jalur klaim jaminan kematian dan pensiun terusan (PT Taspen atau BPJS Ketenagakerjaan).',
      opsi: [
        { value: 'pns', label: 'ASN / PNS / Pensiunan PNS (Taspen)' },
        { value: 'swasta', label: 'Karyawan swasta / peserta BPJS Ketenagakerjaan' },
        { value: 'mandiri', label: 'Wiraswasta / tidak terikat instansi' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'kepesertaan_bpjs',
      pertanyaan: 'Apakah almarhum terdaftar di BPJS Kesehatan',
      petunjuk:
        'Kepesertaan aktif perlu dinonaktifkan agar tagihan iuran mandiri tidak terus berjalan.',
      opsi: [
        { value: 'mandiri', label: 'Ya, peserta Mandiri / Pekerja' },
        { value: 'pbi', label: 'Ya, peserta PBI (bantuan pemerintah)' },
        { value: 'tidak_ada', label: 'Tidak terdaftar BPJS Kesehatan' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'punya_rekening_bank',
      pertanyaan:
        'Apakah almarhum memiliki rekening bank atau aset simpanan aktif',
      petunjuk:
        'Jika ada, ahli waris disarankan menutup atau membaliknamakan rekening setelah Akta Kematian dan KK baru terbit.',
      opsi: [
        { value: 'true', label: 'Ya, ada rekening aktif' },
        { value: 'false', label: 'Tidak ada' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
    },
  ],
  kelahiran: [
    {
      field: 'punya_buku_nikah',
      pertanyaan: 'Apakah orang tua memiliki Buku Nikah atau Akta Perkawinan resmi',
      petunjuk:
        'Jika belum tercatat resmi, pencatatan kelahiran membutuhkan SPTJM Kebenaran Data Pasangan.',
      opsi: [
        { value: 'true', label: 'Ya, ada Buku Nikah / Akta Perkawinan' },
        { value: 'false', label: 'Belum memiliki Buku Nikah / Akta Perkawinan' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'kepesertaan_bpjs_ortu',
      pertanyaan: 'Bagaimana status kepesertaan BPJS Kesehatan orang tua',
      petunjuk:
        'Bayi baru lahir dari ibu peserta aktif JKN-KIS wajib didaftarkan maksimal 28 hari sejak kelahiran.',
      opsi: [
        { value: 'aktif', label: 'Aktif (Mandiri / PPU / Badan Usaha)' },
        { value: 'pbi', label: 'Peserta PBI (KIS Pemerintah)' },
        { value: 'tidak_ada', label: 'Belum terdaftar BPJS Kesehatan' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
  ],
  pernikahan: [
    {
      field: 'agama_catin',
      pertanyaan: 'Jalur pencatatan pernikahan yang dijalani',
      petunjuk:
        'Pernikahan beragama Islam dicatat di KUA (SIMKAH), sedangkan non-Islam dicatat di Dispendukcapil.',
      opsi: [
        { value: 'islam', label: 'Islam (Pencatatan di KUA)' },
        { value: 'non_islam', label: 'Kristen / Katolik / Hindu / Buddha / Konghucu (Dukcapil)' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'beda_domisili',
      pertanyaan: 'Apakah salah satu calon mempelai berdomisili di luar wilayah KUA/kota tujuan akad',
      petunjuk:
        'Jika berbeda kecamatan atau luar Kota Malang, diperlukan Surat Rekomendasi Numpang Nikah.',
      opsi: [
        { value: 'true', label: 'Ya, beda kecamatan / luar kota' },
        { value: 'false', label: 'Tidak, satu kecamatan di Kota Malang' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'punya_bpjs',
      pertanyaan: 'Apakah pasangan perlu menggabungkan atau memutakhirkan data BPJS Kesehatan',
      opsi: [
        { value: 'true', label: 'Ya, perlu perbarui data keluarga BPJS' },
        { value: 'false', label: 'Tidak perlu saat ini' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
    },
  ],
  pindah: [
    {
      field: 'arah_pindah',
      pertanyaan: 'Arah perpindahan domisili yang Anda ajukan',
      petunjuk:
        'Menentukan apakah Anda mengurus SKPWNI keluar daerah, pindah datang ke Kota Malang, atau mutasi dalam kota.',
      opsi: [
        { value: 'datang', label: 'Pindah datang dari luar daerah ke Kota Malang' },
        { value: 'keluar', label: 'Pindah keluar dari Kota Malang ke daerah lain' },
        { value: 'dalam_kota', label: 'Pindah alamat masih dalam wilayah Kota Malang' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'status_hunian',
      pertanyaan: 'Status Kartu Keluarga di alamat tujuan',
      petunjuk:
        'Jika menumpang pada KK keluarga atau pemilik rumah, perlu surat pernyataan tidak keberatan.',
      opsi: [
        { value: 'kk_sendiri', label: 'Membentuk KK baru / rumah sendiri' },
        { value: 'menumpang', label: 'Menumpang pada KK keluarga / pemilik rumah' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
      wajib: true,
    },
    {
      field: 'punya_bpjs',
      pertanyaan: 'Apakah Anda memiliki BPJS Kesehatan yang perlu dipindahkan faskesnya',
      opsi: [
        { value: 'true', label: 'Ya, ingin pindah Faskes Tingkat Pertama' },
        { value: 'false', label: 'Tidak / faskes tetap sama' },
        { value: 'tidak_tahu', label: 'Tidak tahu' },
      ],
    },
  ],
};

export const SEMUA_PROSEDUR: DefinisiProsedur[] = [
  // ============================================================================
  // 1. PERISTIWA KEMATIAN
  // ============================================================================
  {
    id: 'proc-ket-kematian-kelurahan',
    peristiwa_id: 'kematian',
    instansi_id: 'kelurahan-malang',
    instansi_nama: 'Kantor Kelurahan Domisili Setempat',
    nama: 'Surat Keterangan Kematian dari Kelurahan',
    ringkasan:
      'Penerbitan surat keterangan kematian resmi tingkat kelurahan apabila almarhum wafat di rumah atau luar fasilitas kesehatan.',
    kanal: 'offline',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 7,
    wajib: true,
    kondisi_aktivasi: {
      field: 'tempat_meninggal',
      op: 'eq',
      value: 'rumah',
    },
    kondisi_tidak_tahu_hint:
      'Jika wafat di rumah sakit, Anda sudah menerima Surat Keterangan Kematian dari dokter RS dan dapat langsung lanjut ke Dispendukcapil.',
    syarat_dokumen: [
      {
        id: 'doc-pengantar-rt-rw',
        nama: 'Surat Pengantar RT/RW Setempat',
        keterangan: 'Pengantar pelaporan kematian warga di lingkungan RT/RW',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-ktp-almarhum',
        nama: 'KTP-el & KK Asli Almarhum',
        keterangan: 'Untuk pencocokan identitas kependudukan',
        format_dokumen: 'Asli & Fotokopi',
      },
      {
        id: 'doc-ktp-pelapor',
        nama: 'KTP-el Pelapor / Ahli Waris',
        keterangan: 'Pelapor adalah anggota keluarga atau pihak berwenang',
        format_dokumen: 'Asli & Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-surat-ket-kematian-awal',
        nama: 'Surat Keterangan Kematian RS/Kelurahan',
        keterangan: 'Dokumen dasar pengajuan Akta Kematian di Dukcapil',
        format_dokumen: 'Asli',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres96_2018],
    langkah_praktis: [
      'Minta surat pengantar dari Ketua RT/RW domisili almarhum.',
      'Bawa KTP-el pelapor dan KK asli ke Kantor Kelurahan setempat.',
      'Simpan Surat Keterangan Kematian asli untuk diajukan ke Dispendukcapil.',
    ],
    template_ids: ['tpl-pengantar-rt-rw', 'tpl-sptjm-kematian'],
  },
  {
    id: 'proc-akta-kematian',
    peristiwa_id: 'kematian',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Penerbitan Akta Kematian',
    ringkasan:
      'Pencatatan kematian resmi di Dispendukcapil Kota Malang melalui loket MPP Merdeka atau portal daring SIAPEL.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-surat-ket-kematian-awal',
        nama: 'Surat Keterangan Kematian RS/Kelurahan',
        keterangan: 'Asli dari dokter/rumah sakit atau kelurahan',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-kk-lama',
        nama: 'Kartu Keluarga (KK) Asli',
        keterangan: 'KK keluarga yang mencantumkan nama almarhum',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-ktp-almarhum',
        nama: 'KTP-el Asli Almarhum (jika ada)',
        keterangan: 'Diserahkan untuk penonaktifan fisik',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-ktp-pelapor',
        nama: 'KTP-el Pelapor & 2 Saksi',
        keterangan: 'Fotokopi KTP pelapor dan dua orang saksi',
        format_dokumen: 'Fotokopi / Scan',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Berupa dokumen elektronik bertanda tangan elektronik (TTE)',
        format_dokumen: 'PDF/Cetak HVS 80gr',
      },
    ],
    sumber_resmi: [
      SUMBER_RESMI.uu24_2013,
      SUMBER_RESMI.perpres96_2018,
      SUMBER_RESMI.siapel_malang,
    ],
    langkah_praktis: [
      'Siapkan pindaian Surat Keterangan Kematian, KK, dan KTP pelapor.',
      'Ajukan secara daring melalui portal SIAPEL Dispendukcapil Kota Malang atau datang ke MPP Merdeka.',
      'Unduh Kutipan Akta Kematian PDF bertanda tangan elektronik untuk tahap berikutnya.',
    ],
    template_ids: ['tpl-sptjm-kematian', 'tpl-surat-kuasa'],
  },
  {
    id: 'proc-update-kk-kematian',
    peristiwa_id: 'kematian',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Pembaruan Kartu Keluarga (KK) Baru',
    ringkasan:
      'Penghapusan data anggota keluarga yang wafat dan penyesuaian kepala keluarga baru bila diperlukan.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Hasil pencatatan kematian dari tahap sebelumnya',
        format_dokumen: 'PDF/Fotokopi',
      },
      {
        id: 'doc-kk-lama',
        nama: 'Kartu Keluarga (KK) Asli',
        keterangan: 'KK lama yang akan diperbarui',
        format_dokumen: 'Asli',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'KK mutakhir dengan tanda tangan elektronik Dukcapil',
        format_dokumen: 'PDF/Cetak',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres96_2018, SUMBER_RESMI.siapel_malang],
    langkah_praktis: [
      'Ajukan bersamaan atau segera setelah Akta Kematian terbit di SIAPEL / loket MPP Merdeka.',
      'Jika almarhum adalah Kepala Keluarga, tentukan anggota keluarga pengganti (misal istri/anak dewasa) sebagai Kepala Keluarga baru.',
    ],
    template_ids: ['tpl-surat-kuasa'],
  },
  {
    id: 'proc-nonaktif-bpjs-kes',
    peristiwa_id: 'kematian',
    instansi_id: 'bpjs-kes-malang',
    instansi_nama: 'BPJS Kesehatan Cabang Malang',
    nama: 'Penonaktifan Kepesertaan BPJS Kesehatan',
    ringkasan:
      'Pelaporan peserta meninggal dunia agar kepesertaan JKN-KIS dinonaktifkan dan iuran mandiri tidak terus ditagih.',
    kanal: 'hybrid',
    tautan_online: 'https://www.bpjs-kesehatan.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: {
      field: 'kepesertaan_bpjs',
      op: 'in',
      value: ['pbi', 'mandiri'],
    },
    kondisi_tidak_tahu_hint:
      'Cek apakah almarhum memiliki kartu JKN-KIS atau cek status kepesertaan melalui layanan resmi BPJS Care Center 165 / PANDAWA.',
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Sebagai bukti resmi pencatatan kematian',
        format_dokumen: 'Digital/Fotokopi',
      },
      {
        id: 'doc-kartu-bpjs',
        nama: 'Kartu BPJS Kesehatan / NIK Almarhum',
        keterangan: 'Nomor kepesertaan atau identitas peserta JKN',
        format_dokumen: 'Kartu/Data',
      },
      {
        id: 'doc-ktp-pelapor',
        nama: 'KTP-el Pelapor / Ahli Waris',
        keterangan: 'Identitas keluarga yang melaporkan',
        format_dokumen: 'Asli/Foto',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-bukti-nonaktif-bpjs',
        nama: 'Bukti Penonaktifan Kepesertaan JKN',
        keterangan: 'Konfirmasi status nonaktif dari PANDAWA atau loket',
        format_dokumen: 'Digital/Resi',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres82_2018],
    langkah_praktis: [
      'Kirim pengajuan penonaktifan melalui kanal PANDAWA BPJS Kesehatan atau datang ke Kantor Cabang Jl. Tumenggung Suryo No. 44.',
      'Unggah Akta Kematian dan KTP pelapor agar iuran bulan berikutnya berhenti otomatis.',
    ],
  },
  {
    id: 'proc-klaim-taspen',
    peristiwa_id: 'kematian',
    instansi_id: 'taspen-malang',
    instansi_nama: 'PT TASPEN (Persero) Cabang Malang',
    nama: 'Klaim Jaminan Kematian & Pensiun Terusan (Taspen)',
    ringkasan:
      'Pengajuan Uang Duka Wafat, Asuransi Kematian, dan Pensiun Terusan atau Janda/Duda bagi ahli waris ASN/Pensiunan PNS.',
    kanal: 'hybrid',
    tautan_online: 'https://tos.taspen.co.id',
    estimasi_hari: 5,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 365,
    wajib: true,
    kondisi_aktivasi: {
      field: 'status_kerja',
      op: 'eq',
      value: 'pns',
    },
    kondisi_tidak_tahu_hint:
      'Periksa dokumen kepegawaian almarhum (SK Pensiun, Karip, atau Kartu Taspen) untuk memastikan kepesertaan ASN.',
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Akta kematian resmi dari Dispendukcapil',
        format_dokumen: 'Asli/Legalisir',
      },
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'KK setelah pembaruan yang menunjukkan susunan ahli waris',
        format_dokumen: 'Fotokopi/PDF',
      },
      {
        id: 'doc-sk-pensiun',
        nama: 'SK Pensiun / KARIP & Buku Tabungan Ahli Waris',
        keterangan: 'Dokumen kepesertaan Taspen dan rekening penerima manfaat',
        format_dokumen: 'Asli & Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-cair-taspen',
        nama: 'Bukti Pencairan JKM & SK Pensiun Janda/Duda',
        keterangan: 'Pencairan manfaat dan penetapan pensiun terusan',
        format_dokumen: 'Dokumen Resmi',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.pp70_2015],
    langkah_praktis: [
      'Lengkapi formulir permintaan pembayaran klaim melalui layanan Taspen Online Services (TOS) atau loket Cabang Malang.',
      'Pastikan KK terbaru dan Akta Kematian sudah siap sebelum mengajukan klaim agar tidak bolak-balik.',
    ],
    template_ids: ['tpl-ahli-waris'],
  },
  {
    id: 'proc-klaim-bpjstk',
    peristiwa_id: 'kematian',
    instansi_id: 'bpjs-tk-malang',
    instansi_nama: 'BPJS Ketenagakerjaan Cabang Malang',
    nama: 'Klaim Jaminan Kematian (JKM) & JHT Ahli Waris',
    ringkasan:
      'Pengajuan santunan kematian, biaya pemakaman, serta pencairan saldo JHT bagi ahli waris peserta BPJS Ketenagakerjaan.',
    kanal: 'hybrid',
    tautan_online: 'https://www.bpjsketenagakerjaan.go.id',
    estimasi_hari: 7,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 365,
    wajib: true,
    kondisi_aktivasi: {
      field: 'status_kerja',
      op: 'eq',
      value: 'swasta',
    },
    kondisi_tidak_tahu_hint:
      'Tanyakan ke bagian HRD tempat bekerja terakhir atau cek aplikasi JMO apakah almarhum terdaftar sebagai peserta aktif BPJS Ketenagakerjaan.',
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Dokumen resmi dari Dispendukcapil',
        format_dokumen: 'Asli & Fotokopi',
      },
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'Memverifikasi hubungan ahli waris sah',
        format_dokumen: 'Asli & Fotokopi',
      },
      {
        id: 'doc-kartu-bpjstk',
        nama: 'Kartu Peserta BPJS Ketenagakerjaan & KTP Ahli Waris',
        keterangan: 'Serta surat keterangan ahli waris dari kelurahan',
        format_dokumen: 'Asli & Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-cair-bpjstk',
        nama: 'Tanda Terima Klaim JKM & JHT',
        keterangan: 'Pencairan manfaat ke rekening ahli waris',
        format_dokumen: 'Resi/Transfer',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.uu24_2013],
    langkah_praktis: [
      'Siapkan Surat Pernyataan Ahli Waris, Akta Kematian, KK terbaru, dan kartu peserta BPJS Ketenagakerjaan.',
      'Ajukan klaim langsung ke Kantor Cabang BPJS Ketenagakerjaan Jl. Dr. Soetomo No. 1 Malang.',
    ],
    template_ids: ['tpl-ahli-waris'],
  },
  {
    id: 'proc-tutup-rekening-waris',
    peristiwa_id: 'kematian',
    instansi_id: 'kelurahan-malang',
    instansi_nama: 'Kelurahan & Bank Terkait',
    nama: 'Surat Keterangan Ahli Waris & Penutupan Rekening Bank',
    ringkasan:
      'Penyusunan berkas ahli waris untuk pencairan saldo tabungan atau penutupan rekening bank atas nama almarhum.',
    kanal: 'offline',
    estimasi_hari: 5,
    biaya: 'Sesuai ketentuan materai & bank',
    tenggat_hari_dari_kejadian: 180,
    wajib: false,
    kondisi_aktivasi: {
      any: [
        { field: 'punya_rekening_bank', op: 'eq', value: 'true' },
        { field: 'punya_rekening_bank', op: 'eq', value: true },
      ],
    },
    kondisi_tidak_tahu_hint:
      'Periksa buku tabungan fisik atau notifikasi perbankan di rumah untuk memastikan rekening yang masih aktif.',
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Wajib dilampirkan untuk proses pewarisan bank',
        format_dokumen: 'Asli & Fotokopi',
      },
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'Menunjukkan anggota keluarga yang masih hidup',
        format_dokumen: 'Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-surat-waris',
        nama: 'Surat Keterangan Ahli Waris Disahkan',
        keterangan: 'Berkas pengantar pencairan rekening ahli waris',
        format_dokumen: 'Asli bermaterai',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.uu24_2013],
    langkah_praktis: [
      'Gunakan template Surat Pernyataan Ahli Waris dan tandatangani seluruh ahli waris di atas materai.',
      'Minta pengesahan ke Kelurahan dan Kecamatan setempat sebelum dibawa ke kantor cabang bank.',
    ],
    template_ids: ['tpl-ahli-waris'],
  },

  // ============================================================================
  // 2. PERISTIWA KELAHIRAN
  // ============================================================================
  {
    id: 'proc-sptjm-kelahiran',
    peristiwa_id: 'kelahiran',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Penyusunan SPTJM Kebenaran Data Pasangan Suami Istri',
    ringkasan:
      'Dokumen pengganti sementara apabila orang tua belum memiliki Buku Nikah atau Akta Perkawinan resmi saat mendaftarkan kelahiran.',
    kanal: 'offline',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: {
      any: [
        { field: 'punya_buku_nikah', op: 'eq', value: 'false' },
        { field: 'punya_buku_nikah', op: 'eq', value: false },
      ],
    },
    kondisi_tidak_tahu_hint:
      'Jika orang tua memiliki Buku Nikah KUA atau Akta Perkawinan Dukcapil, langkah ini tidak diperlukan.',
    syarat_dokumen: [
      {
        id: 'doc-ktp-ortu',
        nama: 'KTP-el Kedua Orang Tua & 2 Saksi',
        keterangan: 'Dilengkapi tanda tangan kedua saksi di atas materai',
        format_dokumen: 'Asli & Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-bukti-nikah-atau-sptjm',
        nama: 'SPTJM Kebenaran Pasangan Suami Istri',
        keterangan: 'Lampiran sah pengganti akta nikah sesuai Permendagri 108/2019',
        format_dokumen: 'Asli bermaterai',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.permendagri108_2019],
    langkah_praktis: [
      'Isi formulir F-2.04 (SPTJM Kebenaran sebagai Pasangan Suami Istri) dan sertakan dua orang saksi.',
      'Lampirkan bersama permohonan Akta Kelahiran di SIAPEL atau MPP Merdeka.',
    ],
  },
  {
    id: 'proc-akta-kelahiran',
    peristiwa_id: 'kelahiran',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Penerbitan Paket Akta Kelahiran & Pembaruan KK',
    ringkasan:
      'Pencatatan kelahiran bayi sekaligus penerbitan NIK bayi dan pembaruan Kartu Keluarga (KK) dalam satu pengajuan terintegrasi.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 60,
    wajib: true,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-skl-rs',
        nama: 'Surat Keterangan Lahir Asli dari Dokter/Bidan/RS',
        keterangan: 'Mencantumkan tanggal lahir, jenis kelamin, dan nama ibu',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-kk-lama',
        nama: 'Kartu Keluarga (KK) Orang Tua Asli',
        keterangan: 'Untuk penambahan anggota keluarga baru',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-ktp-ortu',
        nama: 'KTP-el Kedua Orang Tua & 2 Saksi',
        keterangan: 'Dilengkapi pengisian formulir F-2.01',
        format_dokumen: 'Fotokopi / Scan',
      },
      {
        id: 'doc-bukti-nikah-atau-sptjm',
        nama: 'Buku Nikah / Akta Perkawinan (atau SPTJM)',
        keterangan: 'Bukti hubungan perkawinan orang tua',
        format_dokumen: 'Asli / Scan',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-akta-kelahiran',
        nama: 'Kutipan Akta Kelahiran',
        keterangan: 'Dokumen PDF TTE dan cetakan resmi',
        format_dokumen: 'PDF/Cetak',
      },
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'Sudah mencantumkan nama dan NIK bayi',
        format_dokumen: 'PDF/Cetak',
      },
    ],
    sumber_resmi: [
      SUMBER_RESMI.perpres96_2018,
      SUMBER_RESMI.permendagri108_2019,
      SUMBER_RESMI.siapel_malang,
    ],
    langkah_praktis: [
      'Pastikan nama lengkap bayi sudah disepakati (minimal 2 kata sesuai Permendagri).',
      'Ajukan paket kelahiran melalui SIAPEL Dispendukcapil Kota Malang agar Akta Kelahiran dan KK baru terbit sekaligus.',
    ],
    template_ids: ['tpl-panduan-formulir-adminduk', 'tpl-surat-kuasa'],
  },
  {
    id: 'proc-kia-anak',
    peristiwa_id: 'kelahiran',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Penerbitan Kartu Identitas Anak (KIA)',
    ringkasan:
      'Penerbitan kartu identitas resmi bagi anak usia di bawah 17 tahun (untuk anak di bawah 5 tahun tanpa pas foto).',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 2,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 90,
    wajib: false,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-akta-kelahiran',
        nama: 'Kutipan Akta Kelahiran',
        keterangan: 'Sudah memuat NIK anak',
        format_dokumen: 'Fotokopi/PDF',
      },
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'Sudah mencantumkan anak',
        format_dokumen: 'Fotokopi/PDF',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-kia',
        nama: 'Kartu Identitas Anak (KIA)',
        keterangan: 'Kartu fisik identitas anak Kota Malang',
        format_dokumen: 'Kartu Fisik',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.siapel_malang],
    langkah_praktis: [
      'Pada portal SIAPEL, centang paket KIA bersamaan saat pengajuan Akta Kelahiran.',
      'Ambil kartu fisik KIA di loket MPP Merdeka sesuai jadwal pengambilan.',
    ],
  },
  {
    id: 'proc-bpjs-bayi',
    peristiwa_id: 'kelahiran',
    instansi_id: 'bpjs-kes-malang',
    instansi_nama: 'BPJS Kesehatan Cabang Malang',
    nama: 'Pendaftaran BPJS Kesehatan Bayi Baru Lahir',
    ringkasan:
      'Aktivasi kepesertaan JKN-KIS bayi baru lahir wajib dilakukan paling lambat 28 hari sejak lahir agar penjaminan tetap berlaku.',
    kanal: 'hybrid',
    tautan_online: 'https://www.bpjs-kesehatan.go.id',
    estimasi_hari: 1,
    biaya: 'Sesuai kelas kepesertaan orang tua',
    tenggat_hari_dari_kejadian: 28,
    wajib: true,
    kondisi_aktivasi: {
      field: 'kepesertaan_bpjs_ortu',
      op: 'in',
      value: ['aktif', 'pbi'],
    },
    kondisi_tidak_tahu_hint:
      'Cek status kepesertaan JKN ibu/ayah melalui aplikasi Mobile JKN atau Care Center 165.',
    syarat_dokumen: [
      {
        id: 'doc-akta-kelahiran',
        nama: 'Kutipan Akta Kelahiran / NIK Bayi',
        keterangan: 'Gunakan NIK bayi dari KK terbaru untuk aktivasi penuh',
        format_dokumen: 'PDF/Fotokopi',
      },
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'Menunjukkan hubungan anak dalam KK orang tua',
        format_dokumen: 'PDF/Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-kartu-bpjs-bayi',
        nama: 'Kartu Digital JKN-KIS Bayi',
        keterangan: 'Tersedia di aplikasi Mobile JKN',
        format_dokumen: 'Digital',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres82_2018],
    langkah_praktis: [
      'Segera daftarkan bayi sebelum hari ke-28 sejak persalinan melalui Mobile JKN, PANDAWA, atau loket BPJS Kesehatan Malang.',
      'Jika Akta Kelahiran & KK baru sudah terbit, langsung perbarui NIK bayi agar tidak nonaktif setelah 3 bulan.',
    ],
  },

  // ============================================================================
  // 3. PERISTIWA PERNIKAHAN
  // ============================================================================
  {
    id: 'proc-pengantar-nikah',
    peristiwa_id: 'pernikahan',
    instansi_id: 'kelurahan-malang',
    instansi_nama: 'Kantor Kelurahan Domisili Setempat',
    nama: 'Surat Pengantar Nikah (Model N1 - N4)',
    ringkasan:
      'Pengurusan surat keterangan untuk nikah dan asal-usul mempelai dari tingkat RT/RW dan Kelurahan domisili KTP.',
    kanal: 'offline',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 14,
    wajib: true,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-pengantar-rt-rw',
        nama: 'Surat Pengantar RT/RW Setempat',
        keterangan: 'Untuk keterangan status belum kawin / status perkawinan',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-ktp-kk-catin',
        nama: 'KTP-el & Kartu Keluarga Calon Mempelai',
        keterangan: 'Masing-masing calon pengantin',
        format_dokumen: 'Asli & Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-pengantar-n1',
        nama: 'Berkas Pengantar Nikah (N1 - N4)',
        keterangan: 'Syarat wajib pendaftaran KUA atau Rekomendasi Nikah',
        format_dokumen: 'Asli',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.pma30_2024],
    langkah_praktis: [
      'Minta surat pengantar RT/RW lalu ajukan formulir N1-N4 ke Kelurahan sesuai alamat KTP.',
      'Sertakan fotokopi akta kelahiran dan pas foto sesuai ketentuan KUA/Dukcapil.',
    ],
    template_ids: ['tpl-pengantar-rt-rw'],
  },
  {
    id: 'proc-rekom-numpang-nikah',
    peristiwa_id: 'pernikahan',
    instansi_id: 'kua-malang',
    instansi_nama: 'KUA Kecamatan Domisili Asal',
    nama: 'Surat Rekomendasi Numpang Nikah',
    ringkasan:
      'Diperlukan apabila akad nikah dilangsungkan di KUA kecamatan lain atau di luar kota asal salah satu mempelai.',
    kanal: 'offline',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 10,
    wajib: true,
    kondisi_aktivasi: {
      any: [
        { field: 'beda_domisili', op: 'eq', value: 'true' },
        { field: 'beda_domisili', op: 'eq', value: true },
      ],
    },
    kondisi_tidak_tahu_hint:
      'Jika KTP salah satu calon mempelai berasal dari luar kecamatan lokasi akad nikah, mintalah rekomendasi nikah di KUA asal.',
    syarat_dokumen: [
      {
        id: 'doc-pengantar-n1',
        nama: 'Berkas Pengantar Nikah (N1 - N4)',
        keterangan: 'Sudah ditandatangani lurah asal',
        format_dokumen: 'Asli',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-rekom-nikah',
        nama: 'Surat Rekomendasi Numpang Nikah',
        keterangan: 'Diserahkan ke KUA lokasi akad nikah',
        format_dokumen: 'Asli',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.pma30_2024],
    langkah_praktis: [
      'Bawa berkas N1-N4 ke KUA kecamatan sesuai alamat KTP mempelai yang berasal dari luar wilayah akad.',
      'Teruskan surat rekomendasi ke KUA tempat akad di Kota Malang.',
    ],
  },
  {
    id: 'proc-pencatatan-kua',
    peristiwa_id: 'pernikahan',
    instansi_id: 'kua-malang',
    instansi_nama: 'KUA Kecamatan Lokasi Akad (Kota Malang)',
    nama: 'Pendaftaran & Pencatatan Nikah di KUA (SIMKAH)',
    ringkasan:
      'Pendaftaran kehendak nikah minimal 10 hari kerja sebelum akad (via SIMKAH) hingga penerbitan Buku Nikah resmi.',
    kanal: 'hybrid',
    tautan_online: 'https://simkah4.kemenag.go.id',
    estimasi_hari: 10,
    biaya: 'Rp 0 (di KUA hari kerja) / Rp 600.000 (di luar KUA/jam kerja)',
    tenggat_hari_dari_kejadian: 10,
    wajib: true,
    kondisi_aktivasi: {
      field: 'agama_catin',
      op: 'eq',
      value: 'islam',
    },
    kondisi_tidak_tahu_hint:
      'Pernikahan secara Islam didaftarkan melalui KUA dan aplikasi SIMKAH; pernikahan non-Islam dicatat di Dispendukcapil.',
    syarat_dokumen: [
      {
        id: 'doc-pengantar-n1',
        nama: 'Berkas Pengantar Nikah (N1 - N4)',
        keterangan: 'Dari kelurahan masing-masing mempelai',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-rekom-nikah',
        nama: 'Surat Rekomendasi Numpang Nikah (jika beda kecamatan)',
        keterangan: 'Khusus mempelai dari luar kecamatan lokasi akad',
        format_dokumen: 'Asli',
        wajib: false,
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-buku-nikah',
        nama: 'Buku Nikah / Kutipan Akta Perkawinan',
        keterangan: 'Bukti pernikahan sah secara hukum negara',
        format_dokumen: 'Buku Fisik & Kartu Digital',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.pma30_2024],
    langkah_praktis: [
      'Daftar secara daring melalui SIMKAH (simkah4.kemenag.go.id) minimal 10 hari kerja sebelum tanggal akad.',
      'Lakukan pemeriksaan berkas dan bimbingan perkawinan di KUA Kota Malang sesuai jadwal.',
    ],
  },
  {
    id: 'proc-akta-kawin-dukcapil',
    peristiwa_id: 'pernikahan',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Pencatatan Akta Perkawinan (Non-Islam)',
    ringkasan:
      'Pencatatan sipil pernikahan bagi pemeluk agama Kristen, Katolik, Hindu, Buddha, dan Konghucu paling lambat 60 hari setelah pemberkatan.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 3,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 60,
    wajib: true,
    kondisi_aktivasi: {
      field: 'agama_catin',
      op: 'eq',
      value: 'non_islam',
    },
    kondisi_tidak_tahu_hint:
      'Pastikan Anda telah memiliki surat pemberkatan atau surat perkawinan dari pemuka agama sebelum melapor ke Dispendukcapil.',
    syarat_dokumen: [
      {
        id: 'doc-pengantar-n1',
        nama: 'Berkas Pengantar Nikah & Surat Pemberkatan Agama',
        keterangan: 'Surat kawin dari gereja/pura/vihara/klenteng',
        format_dokumen: 'Asli & Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-buku-nikah',
        nama: 'Kutipan Akta Perkawinan',
        keterangan: 'Akta resmi pencatatan sipil Dukcapil',
        format_dokumen: 'PDF/Cetak',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres96_2018, SUMBER_RESMI.siapel_malang],
    langkah_praktis: [
      'Laporkan perkawinan maksimal 60 hari sejak tanggal pemberkatan agama melalui SIAPEL atau MPP Merdeka.',
      'Lampirkan akta kelahiran, KTP-el, KK, dan surat pemberkatan dari pemuka agama.',
    ],
  },
  {
    id: 'proc-update-kk-ktp-nikah',
    peristiwa_id: 'pernikahan',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Pembuatan KK Baru Keluarga & Ubah Status KTP-el',
    ringkasan:
      'Pemisahan dari KK orang tua menjadi KK keluarga baru serta pembaruan status perkawinan pada KTP-el.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 2,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-buku-nikah',
        nama: 'Buku Nikah / Kutipan Akta Perkawinan',
        keterangan: 'Bukti sah perubahan status perkawinan',
        format_dokumen: 'Asli & Fotokopi',
      },
      {
        id: 'doc-ktp-kk-catin',
        nama: 'KK Lama Orang Tua & KTP-el Kedua Pasangan',
        keterangan: 'Untuk pecah KK dan cetak ulang KTP-el berstatus Kawin',
        format_dokumen: 'Asli',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Pasangan Baru',
        keterangan: 'Dokumen KK resmi dengan status Kawin Tercatat',
        format_dokumen: 'PDF/Cetak',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres96_2018, SUMBER_RESMI.siapel_malang],
    langkah_praktis: [
      'Jika pasangan berbeda kota, selesaikan terlebih dahulu SKPWNI pindah domisili sebelum menggabungkan ke satu KK.',
      'Ajukan pemecahan KK dan cetak KTP-el baru di portal SIAPEL Dispendukcapil Kota Malang.',
    ],
    template_ids: ['tpl-surat-kuasa'],
  },
  {
    id: 'proc-mutasi-bpjs-nikah',
    peristiwa_id: 'pernikahan',
    instansi_id: 'bpjs-kes-malang',
    instansi_nama: 'BPJS Kesehatan Cabang Malang',
    nama: 'Pembaruan Data Anggota Keluarga BPJS Kesehatan',
    ringkasan:
      'Menggabungkan pasangan dalam satu keluarga BPJS Kesehatan atau memperbarui data nomor KK baru.',
    kanal: 'hybrid',
    tautan_online: 'https://www.bpjs-kesehatan.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: false,
    kondisi_aktivasi: {
      any: [
        { field: 'punya_bpjs', op: 'eq', value: 'true' },
        { field: 'punya_bpjs', op: 'eq', value: true },
      ],
    },
    kondisi_tidak_tahu_hint:
      'Cek status kepesertaan Anda di aplikasi Mobile JKN agar data KK dan faskes pasangan tetap sinkron.',
    syarat_dokumen: [
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Pasangan Baru',
        keterangan: 'Menunjukkan susunan keluarga terbaru',
        format_dokumen: 'PDF/Foto',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-bpjs-updated',
        nama: 'Data Kepesertaan JKN Terbarui',
        keterangan: 'Terlihat di aplikasi Mobile JKN',
        format_dokumen: 'Digital',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres82_2018],
    langkah_praktis: [
      'Gunakan menu Perubahan Data Peserta di aplikasi Mobile JKN atau layanan PANDAWA.',
      'Unggah KK baru agar tanggungan pasangan atau kelas layanan sesuai ketentuan.',
    ],
  },

  // ============================================================================
  // 4. PERISTIWA PINDAH DOMISILI
  // ============================================================================
  {
    id: 'proc-surat-menumpang-kk',
    peristiwa_id: 'pindah',
    instansi_id: 'kelurahan-malang',
    instansi_nama: 'Pemilik Rumah / Kelurahan Tujuan',
    nama: 'Surat Pernyataan Tidak Keberatan Menumpang KK',
    ringkasan:
      'Izin tertulis bermaterai dari kepala keluarga atau pemilik rumah di alamat tujuan apabila Anda menumpang KK.',
    kanal: 'offline',
    estimasi_hari: 1,
    biaya: 'Materai Rp 10.000',
    tenggat_hari_dari_kejadian: 7,
    wajib: true,
    kondisi_aktivasi: {
      field: 'status_hunian',
      op: 'eq',
      value: 'menumpang',
    },
    kondisi_tidak_tahu_hint:
      'Jika Anda tidak menempati rumah milik sendiri/akta jual beli, pastikan pemilik rumah menandatangani surat izin menumpang KK.',
    syarat_dokumen: [
      {
        id: 'doc-kk-tujuan',
        nama: 'Fotokopi KK & KTP Pemilik Rumah/KK Tujuan',
        keterangan: 'Identitas kepala keluarga yang ditumpangi',
        format_dokumen: 'Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-izin-tumpang-kk',
        nama: 'Surat Pernyataan Tidak Keberatan Menumpang KK',
        keterangan: 'Lampiran wajib saat pengajuan pindah datang/dalam kota',
        format_dokumen: 'Asli bermaterai',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.permendagri108_2019],
    langkah_praktis: [
      'Unduh template Surat Pernyataan Tidak Keberatan Menumpang KK di halaman Template Surat.',
      'Minta tanda tangan pemilik rumah/kepala keluarga tujuan di atas materai.',
    ],
    template_ids: ['tpl-izin-tumpang-kk'],
  },
  {
    id: 'proc-skpwni-keluar',
    peristiwa_id: 'pindah',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Penerbitan Surat Keterangan Pindah WNI (SKPWNI) Keluar',
    ringkasan:
      'Pengajuan surat pindah keluar dari Kota Malang menuju kabupaten/kota tujuan baru.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 2,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 14,
    wajib: true,
    kondisi_aktivasi: {
      field: 'arah_pindah',
      op: 'eq',
      value: 'keluar',
    },
    kondisi_tidak_tahu_hint:
      'Jika pindah ke luar Kota Malang, Anda wajib mengurus SKPWNI di daerah asal (Kota Malang) sebelum melapor ke Dukcapil tujuan.',
    syarat_dokumen: [
      {
        id: 'doc-kk-lama',
        nama: 'Kartu Keluarga (KK) Asli & Formulir F-1.03',
        keterangan: 'Menentukan alamat lengkap tujuan pindah',
        format_dokumen: 'Asli / Scan',
      },
      {
        id: 'doc-ktp-pemohon',
        nama: 'KTP-el Pemohon yang Pindah',
        keterangan: 'Identitas warga yang mengajukan pindah',
        format_dokumen: 'Asli & Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-skpwni',
        nama: 'Surat Keterangan Pindah WNI (SKPWNI)',
        keterangan: 'Dibawa ke Dispendukcapil kabupaten/kota tujuan',
        format_dokumen: 'PDF/Cetak',
      },
    ],
    sumber_resmi: [
      SUMBER_RESMI.perpres96_2018,
      SUMBER_RESMI.permendagri108_2019,
      SUMBER_RESMI.siapel_malang,
    ],
    langkah_praktis: [
      'Isi formulir F-1.03 dengan alamat tujuan yang lengkap (RT/RW, kelurahan, kecamatan, kode pos).',
      'Ajukan melalui SIAPEL Kota Malang untuk mendapatkan dokumen SKPWNI digital.',
    ],
    template_ids: ['tpl-panduan-formulir-adminduk'],
  },
  {
    id: 'proc-pindah-datang',
    peristiwa_id: 'pindah',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang (MPP Merdeka)',
    nama: 'Pencatatan Pindah Datang ke Kota Malang (KK & KTP Baru)',
    ringkasan:
      'Pelaporan SKPWNI dari daerah asal agar diterbitkan KK dan KTP-el dengan alamat resmi di Kota Malang.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 2,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: {
      field: 'arah_pindah',
      op: 'eq',
      value: 'datang',
    },
    kondisi_tidak_tahu_hint:
      'Pastikan Anda sudah membawa SKPWNI dari Dispendukcapil daerah asal sebelum mengurus pindah datang di Kota Malang.',
    syarat_dokumen: [
      {
        id: 'doc-skpwni-asal',
        nama: 'SKPWNI dari Daerah Asal',
        keterangan: 'Dokumen pindah resmi dari Dukcapil kota/kabupaten asal',
        format_dokumen: 'Asli/PDF',
      },
      {
        id: 'doc-izin-tumpang-kk',
        nama: 'Surat Pernyataan Tidak Keberatan Menumpang KK',
        keterangan: 'Wajib jika menumpang di KK pemilik rumah/keluarga',
        format_dokumen: 'Asli bermaterai',
        wajib: false,
      },
      {
        id: 'doc-ktp-pemohon',
        nama: 'KTP-el Lama & Formulir F-1.03',
        keterangan: 'KTP-el lama ditarik saat cetak KTP-el alamat Malang',
        format_dokumen: 'Asli',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Domisili Kota Malang',
        keterangan: 'Dokumen resmi beralamat Kota Malang',
        format_dokumen: 'PDF/Cetak',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres96_2018, SUMBER_RESMI.siapel_malang],
    langkah_praktis: [
      'Unggah SKPWNI daerah asal dan isi formulir F-1.03 di portal SIAPEL Kota Malang.',
      'Serahkan KTP-el lama saat mengambil KTP-el baru di loket MPP Merdeka atau kantor kecamatan.',
    ],
    template_ids: ['tpl-izin-tumpang-kk', 'tpl-panduan-formulir-adminduk'],
  },
  {
    id: 'proc-pindah-dalam-kota',
    peristiwa_id: 'pindah',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang / Kecamatan Tujuan',
    nama: 'Pembaruan Alamat KK & KTP-el Dalam Kota Malang',
    ringkasan:
      'Pemutakhiran alamat domisili antar kelurahan atau antar kecamatan di dalam wilayah Kota Malang tanpa SKPWNI antar daerah.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 14,
    wajib: true,
    kondisi_aktivasi: {
      field: 'arah_pindah',
      op: 'eq',
      value: 'dalam_kota',
    },
    kondisi_tidak_tahu_hint:
      'Untuk pindah alamat masih di sesama Kota Malang, proses langsung memperbarui KK dan KTP-el melalui F-1.03.',
    syarat_dokumen: [
      {
        id: 'doc-kk-lama',
        nama: 'Kartu Keluarga (KK) Asli & Formulir F-1.03',
        keterangan: 'Berisi rincian alamat baru di Kota Malang',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-izin-tumpang-kk',
        nama: 'Surat Pernyataan Tidak Keberatan Menumpang KK',
        keterangan: 'Jika menumpang KK di alamat tujuan',
        format_dokumen: 'Asli bermaterai',
        wajib: false,
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Alamat Baru',
        keterangan: 'KK dan KTP-el terbarui sesuai alamat di Kota Malang',
        format_dokumen: 'PDF/Cetak',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres96_2018, SUMBER_RESMI.siapel_malang],
    langkah_praktis: [
      'Ajukan pembaruan alamat melalui SIAPEL atau loket administrasi kecamatan tujuan.',
      'Setelah KK terbit, lanjutkan cetak KTP-el baru dan ubah faskes BPJS bila berpindah cukup jauh.',
    ],
    template_ids: ['tpl-izin-tumpang-kk'],
  },
  {
    id: 'proc-pindah-faskes-bpjs',
    peristiwa_id: 'pindah',
    instansi_id: 'bpjs-kes-malang',
    instansi_nama: 'BPJS Kesehatan Cabang Malang / Mobile JKN',
    nama: 'Pemindahan Fasilitas Kesehatan Tingkat Pertama (FKTP) BPJS',
    ringkasan:
      'Memindahkan klinik atau puskesmas terdaftar BPJS Kesehatan sesuai domisili baru agar berobat rutin lebih dekat.',
    kanal: 'online',
    tautan_online: 'https://www.bpjs-kesehatan.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: false,
    kondisi_aktivasi: {
      any: [
        { field: 'punya_bpjs', op: 'eq', value: 'true' },
        { field: 'punya_bpjs', op: 'eq', value: true },
      ],
    },
    kondisi_tidak_tahu_hint:
      'Periksa nama puskesmas/klinik terdaftar di aplikasi Mobile JKN pada menu Profil Peserta.',
    syarat_dokumen: [
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Alamat Baru',
        keterangan: 'Referensi domisili untuk memilih FKTP terdekat',
        format_dokumen: 'Digital',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-faskes-baru',
        nama: 'FKTP Terbarui di Mobile JKN',
        keterangan: 'Aktif berlaku mulai tanggal 1 bulan berikutnya (atau segera untuk pindah domisili)',
        format_dokumen: 'Digital',
      },
    ],
    sumber_resmi: [SUMBER_RESMI.perpres82_2018],
    langkah_praktis: [
      'Buka aplikasi Mobile JKN, pilih menu Perubahan Data Peserta -> Fasilitas Kesehatan Tingkat I.',
      'Pilih Kota Malang dan Puskesmas/Klinik terdekat dari domisili baru Anda.',
    ],
  },
];
