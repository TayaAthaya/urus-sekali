import type { Fakta, FaktaField, PeristiwaId } from "@/lib/schemas";
import type {
  OpsiPertanyaan,
  PertanyaanKlarifikasi,
} from "@/lib/rule-engine/types";

export const MAX_PERTANYAAN_KLARIFIKASI = 5;

const OPSI_TRI_STATE: OpsiPertanyaan[] = [
  { value: "ya", label: "Ya" },
  { value: "tidak", label: "Tidak" },
  { value: "tidak_tahu", label: "Tidak tahu" },
];

const OPSI_KECAMATAN_MALANG: OpsiPertanyaan[] = [
  { value: "Blimbing", label: "Kecamatan Blimbing" },
  { value: "Kedungkandang", label: "Kecamatan Kedungkandang" },
  { value: "Klojen", label: "Kecamatan Klojen" },
  { value: "Lowokwaru", label: "Kecamatan Lowokwaru" },
  { value: "Sukun", label: "Kecamatan Sukun" },
];

const OPSI_STATUS_PEGAWAI: OpsiPertanyaan[] = [
  { value: "pns_aktif", label: "PNS / ASN Aktif" },
  { value: "pensiunan_pns", label: "Pensiunan PNS / Guru PNS" },
  { value: "swasta", label: "Karyawan Swasta" },
  { value: "mandiri", label: "Pekerja Mandiri / Wirausaha" },
  { value: "tidak_bekerja", label: "Tidak Bekerja" },
  { value: "tidak_tahu", label: "Tidak tahu" },
];

const OPSI_JENIS_PERNIKAHAN: OpsiPertanyaan[] = [
  { value: "islam_kua", label: "Islam (pencatatan di KUA)" },
  {
    value: "non_islam_dukcapil",
    label: "Non-Islam (pencatatan di Dispendukcapil)",
  },
  {
    value: "beda_agama",
    label: "Beda agama (perlu penetapan pengadilan terlebih dahulu)",
  },
];

const OPSI_JENIS_PINDAH: OpsiPertanyaan[] = [
  { value: "antar_kota", label: "Pindah antar kota / kabupaten" },
  {
    value: "antar_kecamatan",
    label: "Pindah antar kecamatan di dalam Kota Malang",
  },
  {
    value: "dalam_kecamatan",
    label: "Pindah kelurahan di dalam kecamatan yang sama",
  },
];

/**
 * Daftar fakta wajib terkurasi untuk 4 peristiwa hidup di Kota Malang
 * (selaras dengan kolom `peristiwa.fakta_wajib` di `supabase/seed-malang.sql`).
 */
export const FAKTA_WAJIB_PERISTIWA: Record<PeristiwaId, readonly FaktaField[]> =
  {
    kematian: [
      "tanggal_kejadian",
      "kecamatan_malang",
      "status_pegawai",
      "peserta_bpjs_kesehatan",
      "peserta_bpjs_ketenagakerjaan",
    ],
    kelahiran: [
      "tanggal_kejadian",
      "kecamatan_malang",
      "peserta_bpjs_kesehatan",
    ],
    pernikahan: ["tanggal_kejadian", "kecamatan_malang", "jenis_pernikahan"],
    pindah_domisili: [
      "tanggal_kejadian",
      "kecamatan_malang",
      "jenis_pindah",
      "peserta_bpjs_kesehatan",
    ],
  };

function buatPertanyaanUntukField(
  peristiwa: PeristiwaId,
  field: FaktaField
): PertanyaanKlarifikasi | null {
  switch (field) {
    case "tanggal_kejadian": {
      const labelTanggal: Record<PeristiwaId, string> = {
        kematian: "Kapan tanggal wafatnya anggota keluarga?",
        kelahiran: "Kapan tanggal kelahiran bayi?",
        pernikahan: "Kapan tanggal pelaksanaan atau rencana pernikahan?",
        pindah_domisili: "Kapan tanggal rencana atau kejadian pindah domisili?",
      };
      return {
        field,
        pertanyaan: labelTanggal[peristiwa],
        tipe: "tanggal",
        opsi: [],
      };
    }

    case "kecamatan_malang":
      return {
        field,
        pertanyaan: "Di kecamatan mana domisili Anda di Kota Malang?",
        tipe: "kecamatan",
        opsi: OPSI_KECAMATAN_MALANG,
      };

    case "status_pegawai":
      return {
        field,
        pertanyaan: "Apa status kepegawaian almarhum/almarhumah?",
        tipe: "pilihan",
        opsi: OPSI_STATUS_PEGAWAI,
        petunjuk_tidak_tahu:
          "Jika tidak yakin, pilih 'Tidak tahu'. Langkah klaim PT TASPEN akan tetap ditampilkan sebagai langkah kondisional beserta cara cek SK Pensiun/KARIP atau Call Center 1500919.",
      };

    case "peserta_bpjs_kesehatan": {
      const teksPertanyaan: Record<PeristiwaId, string> = {
        kematian:
          "Apakah almarhum/almarhumah terdaftar sebagai peserta BPJS Kesehatan (JKN)?",
        kelahiran:
          "Apakah orang tua terdaftar sebagai peserta aktif BPJS Kesehatan (JKN)?",
        pernikahan: "Apakah Anda terdaftar sebagai peserta BPJS Kesehatan?",
        pindah_domisili:
          "Apakah Anda/keluarga terdaftar sebagai peserta BPJS Kesehatan (JKN) yang perlu memindahkan faskes?",
      };
      return {
        field,
        pertanyaan: teksPertanyaan[peristiwa],
        tipe: "tri_state",
        opsi: OPSI_TRI_STATE,
        petunjuk_tidak_tahu:
          "Jika tidak yakin, cek status kepesertaan melalui aplikasi Mobile JKN, Care Center 165, atau layanan PANDAWA BPJS Kesehatan.",
      };
    }

    case "peserta_bpjs_ketenagakerjaan":
      return {
        field,
        pertanyaan:
          "Apakah almarhum/almarhumah terdaftar sebagai peserta BPJS Ketenagakerjaan?",
        tipe: "tri_state",
        opsi: OPSI_TRI_STATE,
        petunjuk_tidak_tahu:
          "Jika tidak yakin, periksa kartu KPJ, slip gaji terakhir, aplikasi JMO, atau hubungi Layanan Masyarakat BPJS Ketenagakerjaan 175.",
      };

    case "jenis_pernikahan":
      return {
        field,
        pertanyaan: "Pencatatan pernikahan dilakukan melalui jalur mana?",
        tipe: "pilihan",
        opsi: OPSI_JENIS_PERNIKAHAN,
      };

    case "jenis_pindah":
      return {
        field,
        pertanyaan: "Termasuk jenis perpindahan domisili yang mana?",
        tipe: "pilihan",
        opsi: OPSI_JENIS_PINDAH,
      };

    case "peristiwa":
    case "hubungan_pelapor":
      return null;
  }
}

/**
 * Mendeteksi fakta wajib yang belum terisi (`null` atau `undefined`) untuk suatu
 * peristiwa hidup di Kota Malang dan menghasilkan maksimal 5 pertanyaan klarifikasi.
 *
 * Catatan: field yang sudah dijawab `"tidak_tahu"` dianggap telah terjawab dan
 * tidak ditanyakan ulang; penanganannya diteruskan ke `evaluasiKondisi` sebagai
 * langkah kondisional.
 */
export function deteksiFaktaKurang(
  peristiwa: PeristiwaId,
  fakta: Partial<Fakta>,
  faktaWajibOverride?: readonly FaktaField[]
): PertanyaanKlarifikasi[] {
  const daftarWajib = faktaWajibOverride ?? FAKTA_WAJIB_PERISTIWA[peristiwa];
  const pertanyaanList: PertanyaanKlarifikasi[] = [];

  for (const field of daftarWajib) {
    if (pertanyaanList.length >= MAX_PERTANYAAN_KLARIFIKASI) {
      break;
    }

    const nilai = fakta[field];
    const belumTerisi = nilai === null || nilai === undefined;
    if (!belumTerisi) {
      continue;
    }

    const pertanyaan = buatPertanyaanUntukField(peristiwa, field);
    if (pertanyaan) {
      pertanyaanList.push(pertanyaan);
    }
  }

  return pertanyaanList;
}
