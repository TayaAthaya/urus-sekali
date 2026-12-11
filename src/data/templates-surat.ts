// src/data/templates-surat.ts

export interface TemplateField {
  key: string;
  label: string;
  placeholder: string;
}

export interface TemplateSurat {
  id: string;
  judul: string;
  kategori: 'Kependudukan' | 'Kematian' | 'Kelahiran' | 'Pindah';
  ringkasan: string;
  dasar_hukum: string;
  fields: TemplateField[];
  renderIsi: (values: Record<string, string>) => string;
}

export const TEMPLATE_SURAT_LIST: TemplateSurat[] = [
  {
    id: 'tpl-surat-kuasa',
    judul: 'Surat Kuasa Pengurusan Dokumen Adminduk',
    kategori: 'Kependudukan',
    ringkasan:
      'Memberi kuasa kepada anggota keluarga dalam satu KK atau pihak tepercaya untuk mengurus berkas di Dispendukcapil Kota Malang.',
    dasar_hukum: 'Perpres No. 96 Tahun 2018 & SOP Dispendukcapil Kota Malang',
    fields: [
      { key: 'pemberi_nama', label: 'Nama Pemberi Kuasa', placeholder: 'Contoh: Budi Santoso' },
      { key: 'pemberi_alamat', label: 'Alamat Pemberi Kuasa', placeholder: 'Jl. Soekarno Hatta No. 12, Lowokwaru, Kota Malang' },
      { key: 'penerima_nama', label: 'Nama Penerima Kuasa', placeholder: 'Contoh: Dina Pratama' },
      { key: 'hubungan', label: 'Hubungan Keluarga', placeholder: 'Contoh: Anak kandung (satu KK)' },
      { key: 'keperluan', label: 'Keperluan Pengurusan', placeholder: 'Pengurusan Akta Kematian dan Pembaruan KK' },
    ],
    renderIsi: (v) => `SURAT KUASA PENGURUSAN ADMINISTRASI KEPENDUDUKAN

Yang bertanda tangan di bawah ini:
Nama Lengkap   : ${v.pemberi_nama || '[Nama Pemberi Kuasa]'}
Alamat         : ${v.pemberi_alamat || '[Alamat Domisili di Kota Malang]'}
(Selanjutnya disebut sebagai PEMBERI KUASA)

Dengan ini memberikan kuasa sepenuhnya kepada:
Nama Lengkap   : ${v.penerima_nama || '[Nama Penerima Kuasa]'}
Hubungan       : ${v.hubungan || '[Hubungan Keluarga]'}
(Selanjutnya disebut sebagai PENERIMA KUASA)

Untuk mengurus, menyerahkan berkas persyaratan, serta mengambil dokumen hasil layanan berupa:
${v.keperluan || '[Sebutkan jenis layanan, misal: Akta Kematian dan Pembaruan KK]'}
di Dinas Kependudukan dan Pencatatan Sipil (Dispendukcapil) Kota Malang / Kecamatan terkait.

Demikian surat kuasa ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.

Kota Malang, ____________________ 2026

Penerima Kuasa,                          Pemberi Kuasa,

                                         [Materai Rp 10.000]

(${v.penerima_nama || '___________________'})                 (${v.pemberi_nama || '___________________'})`,
  },
  {
    id: 'tpl-ahli-waris',
    judul: 'Surat Pernyataan Ahli Waris',
    kategori: 'Kematian',
    ringkasan:
      'Format pernyataan bersama para ahli waris untuk keperluan klaim PT Taspen, BPJS Ketenagakerjaan, maupun pencairan rekening bank.',
    dasar_hukum: 'Ketentuan Administrasi Pewarisan & Klaim JKM',
    fields: [
      { key: 'nama_almarhum', label: 'Nama Almarhum / Almarhumah', placeholder: 'Contoh: Drs. H. Hendra Pratama' },
      { key: 'tanggal_wafat', label: 'Tanggal Meninggal Dunia', placeholder: 'Contoh: 4 Desember 2026' },
      { key: 'alamat_akhir', label: 'Alamat Terakhir', placeholder: 'Kec. Lowokwaru, Kota Malang' },
      { key: 'daftar_waris', label: 'Daftar Nama Ahli Waris', placeholder: '1. Siti Aminah (Istri), 2. Dina Pratama (Anak)' },
    ],
    renderIsi: (v) => `SURAT PERNYATAAN AHLI WARIS

Kami yang bertanda tangan di bawah ini adalah ahli waris yang sah dari almarhum/almarhumah:
Nama Lengkap         : ${v.nama_almarhum || '[Nama Almarhum]'}
Tanggal Meninggal    : ${v.tanggal_wafat || '[Tanggal Wafat]'}
Alamat Terakhir      : ${v.alamat_akhir || '[Alamat Terakhir di Kota Malang]'}

Menyatakan dengan sesungguhnya bahwa ahli waris yang sah dari almarhum/almarhumah tersebut di atas adalah:
${v.daftar_waris || '1. [Nama Istri/Suami]\n2. [Nama Anak Kandung]'}

Surat pernyataan ini dibuat dengan penuh kesadaran tanpa paksaan dari pihak mana pun untuk keperluan administrasi klaim jaminan kematian, pensiun terusan, atau perbankan. Apabila di kemudian hari pernyataan ini tidak benar, kami bersedia menanggung segala akibat hukumnya.

Kota Malang, ____________________ 2026
Para Ahli Waris,

[Tanda tangan seluruh ahli waris di atas Materai Rp 10.000]

Mengetahui / Membenarkan:
Ketua RT / RW                              Lurah Setempat,


(___________________)                      (___________________)`,
  },
  {
    id: 'tpl-sptjm-kematian',
    judul: 'Surat Pernyataan Kematian (SPTJM Kematian)',
    kategori: 'Kematian',
    ringkasan:
      'Surat Pernyataan Tanggung Jawab Mutlak kebenaran data kematian bila tidak memiliki dokumen medis lengkap.',
    dasar_hukum: 'Permendagri No. 108 & 109 Tahun 2019 (Formulir F-2.03)',
    fields: [
      { key: 'pelapor_nama', label: 'Nama Pelapor', placeholder: 'Contoh: Dina Pratama' },
      { key: 'pelapor_alamat', label: 'Alamat Pelapor', placeholder: 'Jl. Cengger Ayam, Lowokwaru, Kota Malang' },
      { key: 'almarhum_nama', label: 'Nama Almarhum', placeholder: 'Contoh: Hendra Pratama' },
      { key: 'tanggal_wafat', label: 'Tanggal Meninggal', placeholder: 'Contoh: 4 Desember 2026' },
    ],
    renderIsi: (v) => `SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)
KEBENARAN DATA KEMATIAN

Saya yang bertanda tangan di bawah ini:
Nama Lengkap   : ${v.pelapor_nama || '[Nama Pelapor]'}
Alamat         : ${v.pelapor_alamat || '[Alamat Pelapor]'}

Menyatakan bahwa:
Nama Almarhum  : ${v.almarhum_nama || '[Nama Almarhum]'}
Telah meninggal dunia pada tanggal: ${v.tanggal_wafat || '[Tanggal Meninggal]'}

Demikian surat pernyataan ini saya buat dengan sebenar-benarnya sebagai pelengkap pencatatan kematian di Dispendukcapil Kota Malang, dan apabila pernyataan ini tidak benar saya bersedia diproses sesuai ketentuan peraturan perundang-undangan.

Kota Malang, ____________________ 2026

Saksi I,                                   Yang Membuat Pernyataan,

(___________________)                      [Materai Rp 10.000]
Saksi II,                                  (${v.pelapor_nama || '___________________'})

(___________________)`,
  },
  {
    id: 'tpl-izin-tumpang-kk',
    judul: 'Surat Pernyataan Tidak Keberatan Menumpang KK',
    kategori: 'Pindah',
    ringkasan:
      'Dokumen izin tertulis pemilik rumah atau kepala keluarga tujuan saat mengurus pindah datang atau ubah alamat KK.',
    dasar_hukum: 'Permendagri No. 108 Tahun 2019 tentang Pelaksanaan Perpres 96/2018',
    fields: [
      { key: 'pemilik_nama', label: 'Nama Pemilik Rumah / Kepala KK Tujuan', placeholder: 'Contoh: Slamet Riyadi' },
      { key: 'alamat_tujuan', label: 'Alamat Tujuan di Kota Malang', placeholder: 'Jl. Keben No. 20, Sukun, Kota Malang' },
      { key: 'pendatang_nama', label: 'Nama Warga yang Menumpang KK', placeholder: 'Contoh: Ahmad Fauzi' },
    ],
    renderIsi: (v) => `SURAT PERNYATAAN TIDAK KEBERATAN MENUMPANG KARTU KELUARGA

Saya yang bertanda tangan di bawah ini:
Nama Kepala Keluarga / Pemilik Rumah : ${v.pemilik_nama || '[Nama Pemilik Rumah]'}
Alamat Lengkap                       : ${v.alamat_tujuan || '[Alamat Lengkap di Kota Malang]'}

Dengan ini menyatakan TIDAK KEBERATAN atas penggunaan alamat rumah dan penumpangan dalam Kartu Keluarga (KK) saya oleh:
Nama Pemohon                         : ${v.pendatang_nama || '[Nama Warga Pemohon]'}

Surat pernyataan ini dibuat untuk keperluan pendaftaran perpindahan penduduk dan pembaruan Kartu Keluarga di Dispendukcapil Kota Malang.

Kota Malang, ____________________ 2026

Yang Menyatakan,

[Materai Rp 10.000]

(${v.pemilik_nama || '___________________'})`,
  },
  {
    id: 'tpl-pengantar-rt-rw',
    judul: 'Draf Surat Pengantar RT/RW (Urusan Kelurahan)',
    kategori: 'Kependudukan',
    ringkasan:
      'Format ringkas permohonan pengantar dari Ketua RT/RW sebelum mengurus surat keterangan kematian atau pengantar nikah N1-N4 di kelurahan.',
    dasar_hukum: 'Tata Laksana Pelayanan Kelurahan Kota Malang',
    fields: [
      { key: 'rt_rw', label: 'Nomor RT / RW & Kelurahan', placeholder: 'Contoh: RT 04 / RW 07, Kel. Tulusrejo' },
      { key: 'pemohon', label: 'Nama Pemohon', placeholder: 'Contoh: Dina Pratama' },
      { key: 'keperluan', label: 'Keperluan Surat', placeholder: 'Pengurusan Surat Keterangan Kematian / Pengantar Nikah N1-N4' },
    ],
    renderIsi: (v) => `SURAT PENGANTAR RT / RW
Wilayah: ${v.rt_rw || '[RT / RW / Kelurahan, Kota Malang]'}

Yang bertanda tangan di bawah ini Ketua RT/RW menerangkan bahwa:
Nama Pemohon   : ${v.pemohon || '[Nama Pemohon]'}
Keperluan      : ${v.keperluan || '[Pengantar Kelurahan Kota Malang]'}

Adalah benar warga yang berdomisili di lingkungan kami dan memerlukan surat keterangan lanjutan dari Kantor Kelurahan setempat.

Kota Malang, ____________________ 2026

Mengetahui Ketua RW,                       Ketua RT,


(___________________)                      (___________________)`,
  },
  {
    id: 'tpl-panduan-formulir-adminduk',
    judul: 'Daftar Isian Persiapan Formulir F-1.03 & F-2.01',
    kategori: 'Kelahiran',
    ringkasan:
      'Lembar contekan data yang perlu disiapkan sebelum mengisi formulir resmi Permendagri 109/2019 (Pindah F-1.03 atau Kelahiran F-2.01) di SIAPEL.',
    dasar_hukum: 'Permendagri No. 109 Tahun 2019 tentang Formulir & Buku Adminduk',
    fields: [
      { key: 'jenis_form', label: 'Jenis Formulir', placeholder: 'F-1.03 (Pindah) atau F-2.01 (Kelahiran/Kematian)' },
      { key: 'kecamatan', label: 'Kecamatan di Kota Malang', placeholder: 'Lowokwaru / Klojen / Blimbing / Sukun / Kedungkandang' },
      { key: 'catatan_berkas', label: 'Catatan Kelengkapan Berkas', placeholder: 'Scan dokumen asli format PDF/JPG ukuran maksimal 2 MB' },
    ],
    renderIsi: (v) => `LEMBAR PERSIAPAN PENGISIAN FORMULIR RESMI (${v.jenis_form || 'F-1.03 / F-2.01'})

Wilayah Layanan : Kecamatan ${v.kecamatan || '[Kecamatan di Kota Malang]'}
Portal Pengajuan: https://dispendukcapil.malangkota.go.id (SIAPEL)

Checklist Sebelum Mengunggah:
[ ] Pastikan foto atau scan dokumen asli terbaca jelas dan tidak terpotong.
[ ] Siapkan data 2 orang saksi (Nama dan NIK pada formulir) untuk pencatatan Akta Kelahiran / Akta Kematian.
[ ] Siapkan email dan nomor ponsel aktif untuk menerima tautan unduh PDF bertanda tangan elektronik (TTE).
[ ] Catatan pribadi: ${v.catatan_berkas || 'Simpan nomor resi pengajuan SIAPEL setelah submit.'}`,
  },
];
