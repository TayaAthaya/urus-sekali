import type { InstansiRingkas } from "@/lib/schemas";
import type { ProsedurDenganRelasi } from "@/lib/rule-engine";

export const INSTANSI_MALANG: Record<string, InstansiRingkas> = {
  dukcapil: {
    id: "dukcapil-malang",
    nama: "Dispendukcapil Kota Malang (MPP Merdeka)",
    alamat:
      "Mal Pelayanan Publik Merdeka, Jl. Merdeka Timur, Kiduldalem, Kec. Klojen, Kota Malang",
    jam_layanan:
      "Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB",
    maps_url:
      "https://www.google.com/maps/search/?api=1&query=Dispendukcapil+Kota+Malang+MPP+Merdeka",
  },
  kelurahan: {
    id: "kelurahan-malang",
    nama: "Kantor Kelurahan Domisili Setempat (Kota Malang)",
    alamat: "Kantor Kelurahan sesuai alamat domisili pada KK di Kota Malang",
    jam_layanan:
      "Senin - Kamis 08.00 - 15.00 WIB, Jumat 08.00 - 14.30 WIB",
    maps_url:
      "https://www.google.com/maps/search/?api=1&query=Kantor+Kelurahan+Kota+Malang",
  },
  kua: {
    id: "kua-malang",
    nama: "Kantor Urusan Agama (KUA) Kecamatan / Kemenag Kota Malang",
    alamat: "KUA sesuai kecamatan domisili calon pengantin di Kota Malang",
    jam_layanan: "Senin - Jumat 07.30 - 16.00 WIB",
    maps_url:
      "https://www.google.com/maps/search/?api=1&query=KUA+Kota+Malang",
  },
  bpjsKes: {
    id: "bpjs-kes-malang",
    nama: "BPJS Kesehatan Kantor Cabang Malang",
    alamat:
      "Jl. Tumenggung Suryo No. 44, Bunulrejo, Kec. Blimbing, Kota Malang",
    jam_layanan: "Senin - Jumat 08.00 - 15.00 WIB",
    maps_url:
      "https://www.google.com/maps/search/?api=1&query=BPJS+Kesehatan+Cabang+Malang",
  },
  bpjsTk: {
    id: "bpjs-tk-malang",
    nama: "BPJS Ketenagakerjaan Kantor Cabang Malang",
    alamat: "Jl. Dr. Soetomo No. 1, Klojen, Kec. Klojen, Kota Malang",
    jam_layanan: "Senin - Jumat 08.00 - 15.30 WIB",
    maps_url:
      "https://www.google.com/maps/search/?api=1&query=BPJS+Ketenagakerjaan+Cabang+Malang",
  },
  taspen: {
    id: "taspen-malang",
    nama: "PT TASPEN (Persero) Kantor Cabang Malang",
    alamat: "Jl. Raden Intan, Polowijen, Kec. Blimbing, Kota Malang",
    jam_layanan: "Senin - Jumat 08.00 - 15.00 WIB",
    maps_url:
      "https://www.google.com/maps/search/?api=1&query=PT+Taspen+Cabang+Malang",
  },
};

export const PROSEDUR_KEMATIAN_MALANG: ProsedurDenganRelasi[] = [
  {
    id: "proc-kematian-akta",
    peristiwa_id: "kematian",
    nama: "Penerbitan Akta Kematian",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 30,
    kondisi_aktivasi: {
      all: [{ field: "peristiwa", operator: "eq", value: "kematian" }],
    },
    deskripsi:
      "Pelaporan dan pencatatan kematian di Dispendukcapil Kota Malang agar terbit Kutipan Akta Kematian resmi.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      {
        id: "doc-surat-ket-kematian-awal",
        nama: "Surat Keterangan Kematian dari RS/Dokter atau Kelurahan",
        wajib: true,
      },
      {
        id: "doc-kk-lama",
        nama: "Kartu Keluarga (KK) Asli",
        wajib: true,
      },
      {
        id: "doc-ktp-almarhum",
        nama: "KTP-el Asli Almarhum/Almarhumah",
        wajib: false,
      },
      {
        id: "doc-ktp-pelapor-saksi",
        nama: "KTP-el Pelapor dan 2 Orang Saksi",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      {
        id: "doc-akta-kematian",
        nama: "Kutipan Akta Kematian",
      },
    ],
    sumber: [
      {
        id: "src-kematian-akta-uu24",
        prosedur_id: "proc-kematian-akta",
        url: "https://peraturan.bpk.go.id",
        judul: "UU No. 24 Tahun 2013 & Perpres No. 96 Tahun 2018",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kematian-kk-baru",
    peristiwa_id: "kematian",
    nama: "Pembaruan Kartu Keluarga (KK) Baru",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 30,
    kondisi_aktivasi: {
      all: [{ field: "peristiwa", operator: "eq", value: "kematian" }],
    },
    deskripsi:
      "Pembaruan Kartu Keluarga untuk menghapus data anggota keluarga yang wafat.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      {
        id: "doc-akta-kematian",
        nama: "Kutipan Akta Kematian",
        wajib: true,
      },
      {
        id: "doc-kk-lama",
        nama: "Kartu Keluarga (KK) Asli",
        wajib: true,
      },
      {
        id: "doc-ktp-pelapor-saksi",
        nama: "KTP-el Pelapor dan 2 Orang Saksi",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      {
        id: "doc-kk-baru",
        nama: "Kartu Keluarga (KK) Terbaru",
      },
    ],
    sumber: [
      {
        id: "src-kematian-kk-dukcapil",
        prosedur_id: "proc-kematian-kk-baru",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "Portal Layanan Dispendukcapil Kota Malang (Pembaruan KK)",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kematian-nonaktif-bpjs-kes",
    peristiwa_id: "kematian",
    nama: "Penonaktifan Kepesertaan BPJS Kesehatan",
    instansi_id: INSTANSI_MALANG.bpjsKes.id,
    instansi: INSTANSI_MALANG.bpjsKes,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 30,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "kematian" },
        { field: "peserta_bpjs_kesehatan", operator: "eq", value: "ya" },
      ],
    },
    deskripsi:
      "Pelaporan peserta meninggal dunia ke BPJS Kesehatan melalui layanan PANDAWA atau kantor cabang.",
    petunjuk_tidak_tahu:
      "Cek status kepesertaan melalui Care Center 165 atau layanan PANDAWA BPJS Kesehatan.",
    syarat_dokumen: [
      {
        id: "doc-akta-kematian",
        nama: "Kutipan Akta Kematian",
        wajib: true,
      },
      {
        id: "doc-kartu-bpjs-kes",
        nama: "Kartu BPJS Kesehatan / Data Kepesertaan JKN",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      {
        id: "doc-bukti-nonaktif-bpjs-kes",
        nama: "Bukti Penonaktifan Kepesertaan BPJS Kesehatan",
      },
    ],
    sumber: [
      {
        id: "src-kematian-bpjs-kes",
        prosedur_id: "proc-kematian-nonaktif-bpjs-kes",
        url: "https://www.bpjs-kesehatan.go.id",
        judul: "Informasi Layanan Kepesertaan BPJS Kesehatan",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kematian-klaim-taspen",
    peristiwa_id: "kematian",
    nama: "Klaim Jaminan Kematian, Uang Duka Wafat & Pensiun Terusan (PT TASPEN)",
    instansi_id: INSTANSI_MALANG.taspen.id,
    instansi: INSTANSI_MALANG.taspen,
    kanal: "hybrid",
    estimasi_hari: 5,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 365,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "kematian" },
        {
          field: "status_pegawai",
          operator: "in",
          value: ["pns_aktif", "pensiunan_pns"],
        },
      ],
    },
    deskripsi:
      "Pengajuan hak ahli waris bagi ASN aktif atau pensiunan PNS (termasuk guru PNS) di PT TASPEN Cabang Malang.",
    petunjuk_tidak_tahu:
      "Periksa berkas SK Pensiun, kartu KARIP, atau konfirmasi ke PT TASPEN Call Center 1500919.",
    syarat_dokumen: [
      {
        id: "doc-akta-kematian",
        nama: "Kutipan Akta Kematian",
        wajib: true,
      },
      {
        id: "doc-kk-baru",
        nama: "Kartu Keluarga (KK) Terbaru",
        wajib: true,
      },
      {
        id: "doc-sk-pensiun-karip",
        nama: "SK Pensiun / Kartu Identitas Pensiun (KARIP)",
        wajib: true,
      },
      {
        id: "doc-buku-tabungan-ahli-waris",
        nama: "Buku Tabungan Rekening Ahli Waris",
        wajib: true,
      },
      {
        id: "doc-bukti-hubungan-ahli-waris",
        nama: "Buku Nikah / Akta Kelahiran Ahli Waris",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      {
        id: "doc-bukti-klaim-taspen",
        nama: "Bukti Pencairan Manfaat TASPEN & SK Pensiun Terusan",
      },
    ],
    sumber: [
      {
        id: "src-kematian-taspen",
        prosedur_id: "proc-kematian-klaim-taspen",
        url: "https://www.taspen.co.id",
        judul: "Panduan Klaim UDW, Askem & Pensiun Terusan PT TASPEN",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kematian-klaim-bpjs-tk",
    peristiwa_id: "kematian",
    nama: "Klaim Jaminan Kematian (JKM) & JHT BPJS Ketenagakerjaan",
    instansi_id: INSTANSI_MALANG.bpjsTk.id,
    instansi: INSTANSI_MALANG.bpjsTk,
    kanal: "hybrid",
    estimasi_hari: 7,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: null,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "kematian" },
        {
          field: "peserta_bpjs_ketenagakerjaan",
          operator: "eq",
          value: "ya",
        },
      ],
    },
    deskripsi:
      "Pengajuan santunan JKM dan pencairan JHT oleh ahli waris peserta BPJS Ketenagakerjaan.",
    petunjuk_tidak_tahu:
      "Periksa kartu KPJ, slip gaji terakhir, aplikasi JMO, atau hubungi Layanan Masyarakat BPJS Ketenagakerjaan 175.",
    syarat_dokumen: [
      {
        id: "doc-akta-kematian",
        nama: "Kutipan Akta Kematian",
        wajib: true,
      },
      {
        id: "doc-kk-baru",
        nama: "Kartu Keluarga (KK) Terbaru",
        wajib: true,
      },
      {
        id: "doc-kartu-bpjs-tk",
        nama: "Kartu Peserta BPJS Ketenagakerjaan (KPJ)",
        wajib: true,
      },
      {
        id: "doc-buku-tabungan-ahli-waris",
        nama: "Buku Tabungan Rekening Ahli Waris",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      {
        id: "doc-bukti-klaim-bpjs-tk",
        nama: "Bukti Pencairan Klaim JKM / JHT BPJS Ketenagakerjaan",
      },
    ],
    sumber: [
      {
        id: "src-kematian-bpjs-tk",
        prosedur_id: "proc-kematian-klaim-bpjs-tk",
        url: "https://www.bpjsketenagakerjaan.go.id",
        judul: "Panduan Klaim JKM dan JHT BPJS Ketenagakerjaan",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kematian-ahli-waris-rekening",
    peristiwa_id: "kematian",
    nama: "Arahan Awal Surat Keterangan Ahli Waris & Penutupan Rekening Bank",
    instansi_id: INSTANSI_MALANG.kelurahan.id,
    instansi: INSTANSI_MALANG.kelurahan,
    kanal: "offline",
    estimasi_hari: 3,
    biaya: "Mengikuti ketentuan kelurahan/instansi terkait",
    tenggat_hari_dari_kejadian: null,
    kondisi_aktivasi: {
      all: [{ field: "peristiwa", operator: "eq", value: "kematian" }],
    },
    deskripsi:
      "Langkah prosedural awal mengurus Surat Keterangan Ahli Waris di kelurahan setempat.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      {
        id: "doc-akta-kematian",
        nama: "Kutipan Akta Kematian",
        wajib: true,
      },
      {
        id: "doc-kk-baru",
        nama: "Kartu Keluarga (KK) Terbaru",
        wajib: true,
      },
      {
        id: "doc-ktp-pelapor-saksi",
        nama: "KTP-el Pelapor dan 2 Orang Saksi",
        wajib: true,
      },
      {
        id: "doc-bukti-hubungan-ahli-waris",
        nama: "Buku Nikah / Akta Kelahiran Ahli Waris",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      {
        id: "doc-surat-ket-ahli-waris",
        nama: "Surat Keterangan Ahli Waris",
      },
    ],
    sumber: [
      {
        id: "src-kematian-kelurahan",
        prosedur_id: "proc-kematian-ahli-waris-rekening",
        url: "https://malangkota.go.id",
        judul: "Layanan Administrasi Kelurahan Pemerintah Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
];

export const PROSEDUR_KELAHIRAN_MALANG: ProsedurDenganRelasi[] = [
  {
    id: "proc-kelahiran-akta",
    peristiwa_id: "kelahiran",
    nama: "Penerbitan Akta Kelahiran",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 60,
    kondisi_aktivasi: {
      all: [{ field: "peristiwa", operator: "eq", value: "kelahiran" }],
    },
    deskripsi:
      "Pencatatan kelahiran bayi di Dispendukcapil Kota Malang untuk menerbitkan Akta Kelahiran.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      {
        id: "doc-skl-rs",
        nama: "Surat Keterangan Lahir dari RS/Bidan",
        wajib: true,
      },
      {
        id: "doc-kk-ortu",
        nama: "Kartu Keluarga (KK) Orang Tua",
        wajib: true,
      },
      {
        id: "doc-buku-nikah-ortu",
        nama: "Buku Nikah / Akta Perkawinan Orang Tua",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      { id: "doc-akta-kelahiran", nama: "Kutipan Akta Kelahiran" },
    ],
    sumber: [
      {
        id: "src-kelahiran-akta",
        prosedur_id: "proc-kelahiran-akta",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "SOP Penerbitan Akta Kelahiran Dispendukcapil Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kelahiran-kk-baru",
    peristiwa_id: "kelahiran",
    nama: "Pembaruan Kartu Keluarga (Penambahan Anggota Bayi)",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 60,
    kondisi_aktivasi: {
      all: [{ field: "peristiwa", operator: "eq", value: "kelahiran" }],
    },
    deskripsi: "Penambahan NIK dan nama bayi ke dalam Kartu Keluarga.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      { id: "doc-akta-kelahiran", nama: "Kutipan Akta Kelahiran", wajib: true },
      { id: "doc-kk-ortu", nama: "Kartu Keluarga (KK) Orang Tua", wajib: true },
    ],
    hasil_dokumen: [
      { id: "doc-kk-bayi", nama: "Kartu Keluarga (KK) dengan Data Bayi" },
    ],
    sumber: [
      {
        id: "src-kelahiran-kk",
        prosedur_id: "proc-kelahiran-kk-baru",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "SOP Pembaruan KK Dispendukcapil Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kelahiran-kia",
    peristiwa_id: "kelahiran",
    nama: "Penerbitan Kartu Identitas Anak (KIA)",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 2,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: null,
    kondisi_aktivasi: {
      all: [{ field: "peristiwa", operator: "eq", value: "kelahiran" }],
    },
    deskripsi: "Penerbitan KIA untuk anak usia di bawah 5 tahun.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      { id: "doc-akta-kelahiran", nama: "Kutipan Akta Kelahiran", wajib: true },
      { id: "doc-kk-ortu", nama: "Kartu Keluarga (KK) Orang Tua", wajib: true },
    ],
    hasil_dokumen: [{ id: "doc-kia", nama: "Kartu Identitas Anak (KIA)" }],
    sumber: [
      {
        id: "src-kelahiran-kia",
        prosedur_id: "proc-kelahiran-kia",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "SOP Penerbitan KIA Dispendukcapil Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-kelahiran-bpjs-bayi",
    peristiwa_id: "kelahiran",
    nama: "Pendaftaran Bayi Baru Lahir ke BPJS Kesehatan",
    instansi_id: INSTANSI_MALANG.bpjsKes.id,
    instansi: INSTANSI_MALANG.bpjsKes,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 28,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "kelahiran" },
        { field: "peserta_bpjs_kesehatan", operator: "eq", value: "ya" },
      ],
    },
    deskripsi:
      "Pendaftaran bayi baru lahir sebagai peserta JKN paling lambat 28 hari sejak lahir.",
    petunjuk_tidak_tahu:
      "Cek kepesertaan JKN orang tua lewat Mobile JKN atau Care Center 165.",
    syarat_dokumen: [
      { id: "doc-akta-kelahiran", nama: "Kutipan Akta Kelahiran", wajib: true },
      {
        id: "doc-kk-bayi",
        nama: "Kartu Keluarga (KK) dengan Data Bayi",
        wajib: true,
      },
      {
        id: "doc-kartu-bpjs-ortu",
        nama: "Kartu BPJS Kesehatan Orang Tua",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      { id: "doc-kartu-bpjs-bayi", nama: "Kepesertaan JKN Bayi Baru Lahir" },
    ],
    sumber: [
      {
        id: "src-kelahiran-bpjs",
        prosedur_id: "proc-kelahiran-bpjs-bayi",
        url: "https://www.bpjs-kesehatan.go.id",
        judul: "Pendaftaran Bayi Baru Lahir BPJS Kesehatan",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
];

export const PROSEDUR_PERNIKAHAN_MALANG: ProsedurDenganRelasi[] = [
  {
    id: "proc-nikah-kua",
    peristiwa_id: "pernikahan",
    nama: "Pencatatan Pernikahan di KUA (Islam)",
    instansi_id: INSTANSI_MALANG.kua.id,
    instansi: INSTANSI_MALANG.kua,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis di KUA jam kerja (Rp 0)",
    tenggat_hari_dari_kejadian: 0,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "pernikahan" },
        { field: "jenis_pernikahan", operator: "eq", value: "islam_kua" },
      ],
    },
    deskripsi: "Pencatatan nikah dan penerbitan Buku Nikah melalui KUA/SIMKAH.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      {
        id: "doc-pengantar-nikah-n1",
        nama: "Surat Pengantar Nikah (N1-N4) dari Kelurahan",
        wajib: true,
      },
      { id: "doc-ktp-catin", nama: "KTP-el Kedua Calon Pengantin", wajib: true },
    ],
    hasil_dokumen: [{ id: "doc-buku-nikah", nama: "Buku Nikah Resmi KUA" }],
    sumber: [
      {
        id: "src-nikah-kua",
        prosedur_id: "proc-nikah-kua",
        url: "https://simkah4.kemenag.go.id",
        judul: "Panduan Pencatatan Nikah SIMKAH Kemenag RI",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-nikah-dukcapil",
    peristiwa_id: "pernikahan",
    nama: "Pencatatan Perkawinan Non-Islam di Dispendukcapil",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 2,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 60,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "pernikahan" },
        {
          field: "jenis_pernikahan",
          operator: "eq",
          value: "non_islam_dukcapil",
        },
      ],
    },
    deskripsi:
      "Pencatatan perkawinan bagi pemeluk agama non-Islam untuk menerbitkan Kutipan Akta Perkawinan.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      {
        id: "doc-surat-nikah-agama",
        nama: "Surat Keterangan Pemberkatan / Perkawinan dari Pemuka Agama",
        wajib: true,
      },
      { id: "doc-ktp-catin", nama: "KTP-el Kedua Calon Pengantin", wajib: true },
    ],
    hasil_dokumen: [
      { id: "doc-akta-perkawinan", nama: "Kutipan Akta Perkawinan" },
    ],
    sumber: [
      {
        id: "src-nikah-dukcapil",
        prosedur_id: "proc-nikah-dukcapil",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "SOP Pencatatan Perkawinan Dispendukcapil Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-nikah-kk-ktp",
    peristiwa_id: "pernikahan",
    nama: "Pembaruan Kartu Keluarga & Status Kawin pada KTP-el",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 2,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 60,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "pernikahan" },
        {
          field: "jenis_pernikahan",
          operator: "in",
          value: ["islam_kua", "non_islam_dukcapil"],
        },
      ],
    },
    deskripsi:
      "Penerbitan KK pasangan baru dan pembaruan status perkawinan pada KTP-el.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      { id: "doc-buku-nikah", nama: "Buku Nikah Resmi KUA", wajib: false },
      {
        id: "doc-akta-perkawinan",
        nama: "Kutipan Akta Perkawinan",
        wajib: false,
      },
      { id: "doc-ktp-catin", nama: "KTP-el Kedua Calon Pengantin", wajib: true },
    ],
    hasil_dokumen: [
      { id: "doc-kk-nikah", nama: "Kartu Keluarga & KTP-el Status Kawin" },
    ],
    sumber: [
      {
        id: "src-nikah-kk",
        prosedur_id: "proc-nikah-kk-ktp",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "Pembaruan KK & KTP-el Pasca Pernikahan Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
];

export const PROSEDUR_PINDAH_MALANG: ProsedurDenganRelasi[] = [
  {
    id: "proc-pindah-skpwni",
    peristiwa_id: "pindah_domisili",
    nama: "Penerbitan Surat Keterangan Pindah WNI (SKPWNI)",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 30,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "pindah_domisili" },
        { field: "jenis_pindah", operator: "eq", value: "antar_kota" },
      ],
    },
    deskripsi:
      "Pengurusan SKPWNI dari Dispendukcapil daerah asal untuk perpindahan antar kabupaten/kota.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      { id: "doc-kk-asal", nama: "Kartu Keluarga (KK) Asal", wajib: true },
      { id: "doc-ktp-pemohon", nama: "KTP-el Pemohon", wajib: true },
    ],
    hasil_dokumen: [
      { id: "doc-skpwni", nama: "Surat Keterangan Pindah WNI (SKPWNI)" },
    ],
    sumber: [
      {
        id: "src-pindah-skpwni",
        prosedur_id: "proc-pindah-skpwni",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "SOP Pindah Datang (SKPWNI) Dispendukcapil Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-pindah-kk-ktp",
    peristiwa_id: "pindah_domisili",
    nama: "Pembaruan KK & KTP-el Alamat Baru Kota Malang",
    instansi_id: INSTANSI_MALANG.dukcapil.id,
    instansi: INSTANSI_MALANG.dukcapil,
    kanal: "hybrid",
    estimasi_hari: 2,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: 30,
    kondisi_aktivasi: {
      all: [{ field: "peristiwa", operator: "eq", value: "pindah_domisili" }],
    },
    deskripsi:
      "Penerbitan KK dan KTP-el dengan alamat domisili baru di Kota Malang.",
    petunjuk_tidak_tahu: null,
    syarat_dokumen: [
      {
        id: "doc-skpwni",
        nama: "Surat Keterangan Pindah WNI (SKPWNI)",
        wajib: false,
      },
      { id: "doc-kk-asal", nama: "Kartu Keluarga (KK) Asal", wajib: true },
      { id: "doc-ktp-pemohon", nama: "KTP-el Pemohon", wajib: true },
    ],
    hasil_dokumen: [
      { id: "doc-kk-alamat-baru", nama: "KK & KTP-el Alamat Baru" },
    ],
    sumber: [
      {
        id: "src-pindah-kk",
        prosedur_id: "proc-pindah-kk-ktp",
        url: "https://dispendukcapil.malangkota.go.id",
        judul: "Pembaruan KK & KTP-el Pindah Alamat Kota Malang",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
  {
    id: "proc-pindah-faskes-bpjs",
    peristiwa_id: "pindah_domisili",
    nama: "Pemindahan Fasilitas Kesehatan (Faskes) BPJS Kesehatan",
    instansi_id: INSTANSI_MALANG.bpjsKes.id,
    instansi: INSTANSI_MALANG.bpjsKes,
    kanal: "online",
    estimasi_hari: 1,
    biaya: "Gratis (Rp 0)",
    tenggat_hari_dari_kejadian: null,
    kondisi_aktivasi: {
      all: [
        { field: "peristiwa", operator: "eq", value: "pindah_domisili" },
        { field: "peserta_bpjs_kesehatan", operator: "eq", value: "ya" },
      ],
    },
    deskripsi:
      "Pengajuan pindah Faskes Tingkat Pertama ke lokasi terdekat dari alamat baru via Mobile JKN.",
    petunjuk_tidak_tahu:
      "Periksa kepesertaan JKN di aplikasi Mobile JKN atau Care Center 165.",
    syarat_dokumen: [
      {
        id: "doc-kk-alamat-baru",
        nama: "KK & KTP-el Alamat Baru",
        wajib: true,
      },
      {
        id: "doc-kartu-bpjs-kes",
        nama: "Kartu BPJS Kesehatan / Akun Mobile JKN",
        wajib: true,
      },
    ],
    hasil_dokumen: [
      {
        id: "doc-bukti-pindah-faskes",
        nama: "Konfirmasi Perubahan Faskes Mobile JKN",
      },
    ],
    sumber: [
      {
        id: "src-pindah-bpjs",
        prosedur_id: "proc-pindah-faskes-bpjs",
        url: "https://www.bpjs-kesehatan.go.id",
        judul: "Panduan Perubahan Faskes BPJS Kesehatan",
        tanggal_verifikasi: "2026-12-11",
        kurator: "Tim UrusSekali",
      },
    ],
  },
];

export const SEMUA_PROSEDUR_MALANG: ProsedurDenganRelasi[] = [
  ...PROSEDUR_KEMATIAN_MALANG,
  ...PROSEDUR_KELAHIRAN_MALANG,
  ...PROSEDUR_PERNIKAHAN_MALANG,
  ...PROSEDUR_PINDAH_MALANG,
];
