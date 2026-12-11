import type {
  Fakta,
  JawabanTriState,
  JenisPernikahan,
  JenisPindah,
  KecamatanMalang,
  PeristiwaId,
  StatusPegawai,
} from "@/lib/schemas";

export interface OpsiPilihan<T extends string = string> {
  value: T;
  label: string;
}

export const OPSI_PERISTIWA: readonly {
  id: PeristiwaId;
  nama: string;
  ringkasan: string;
}[] = [
  {
    id: "kelahiran",
    nama: "Kelahiran",
    ringkasan: "Akta kelahiran, pembaruan KK, KIA, dan pendaftaran BPJS bayi.",
  },
  {
    id: "pernikahan",
    nama: "Pernikahan",
    ringkasan: "Pencatatan KUA atau Dispendukcapil, KK baru, dan pembaruan KTP.",
  },
  {
    id: "kematian",
    nama: "Kematian",
    ringkasan: "Akta kematian, pembaruan KK, klaim pensiun, dan penutupan BPJS.",
  },
  {
    id: "pindah_domisili",
    nama: "Pindah Domisili",
    ringkasan: "SKPWNI, pembaruan KK dan KTP, serta pindah faskes BPJS.",
  },
];

export const LABEL_PERISTIWA: Record<PeristiwaId, string> = {
  kelahiran: "Kelahiran",
  pernikahan: "Pernikahan",
  kematian: "Kematian",
  pindah_domisili: "Pindah Domisili",
};

export const OPSI_KECAMATAN: readonly OpsiPilihan<KecamatanMalang>[] = [
  { value: "Blimbing", label: "Blimbing" },
  { value: "Kedungkandang", label: "Kedungkandang" },
  { value: "Klojen", label: "Klojen" },
  { value: "Lowokwaru", label: "Lowokwaru" },
  { value: "Sukun", label: "Sukun" },
];

export const OPSI_TRI_STATE: readonly OpsiPilihan<JawabanTriState>[] = [
  { value: "ya", label: "Ya" },
  { value: "tidak", label: "Tidak" },
  { value: "tidak_tahu", label: "Tidak tahu" },
];

export const OPSI_STATUS_PEGAWAI: readonly OpsiPilihan<StatusPegawai>[] = [
  { value: "pns_aktif", label: "PNS / ASN Aktif" },
  { value: "pensiunan_pns", label: "Pensiunan PNS / Guru PNS" },
  { value: "swasta", label: "Karyawan Swasta" },
  { value: "mandiri", label: "Pekerja Mandiri / Wirausaha" },
  { value: "tidak_bekerja", label: "Tidak Bekerja" },
  { value: "tidak_tahu", label: "Tidak tahu" },
];

export const OPSI_JENIS_PERNIKAHAN: readonly OpsiPilihan<JenisPernikahan>[] = [
  { value: "islam_kua", label: "Islam (pencatatan di KUA)" },
  { value: "non_islam_dukcapil", label: "Non-Islam (Dispendukcapil)" },
  { value: "beda_agama", label: "Beda agama (penetapan pengadilan)" },
];

export const OPSI_JENIS_PINDAH: readonly OpsiPilihan<JenisPindah>[] = [
  { value: "antar_kota", label: "Antar kota / kabupaten" },
  { value: "antar_kecamatan", label: "Antar kecamatan di Kota Malang" },
  { value: "dalam_kecamatan", label: "Dalam kecamatan yang sama" },
];

export const LABEL_STATUS_PEGAWAI: Record<StatusPegawai, string> = {
  pns_aktif: "PNS / ASN Aktif",
  pensiunan_pns: "Pensiunan PNS / Guru PNS",
  swasta: "Karyawan Swasta",
  mandiri: "Pekerja Mandiri / Wirausaha",
  tidak_bekerja: "Tidak Bekerja",
  tidak_tahu: "Tidak tahu",
};

export const LABEL_TRI_STATE: Record<JawabanTriState, string> = {
  ya: "Ya",
  tidak: "Tidak",
  tidak_tahu: "Tidak tahu",
};

export const LABEL_JENIS_PERNIKAHAN: Record<JenisPernikahan, string> = {
  islam_kua: "Islam (KUA)",
  non_islam_dukcapil: "Non-Islam (Dispendukcapil)",
  beda_agama: "Beda agama",
};

export const LABEL_JENIS_PINDAH: Record<JenisPindah, string> = {
  antar_kota: "Antar kota / kabupaten",
  antar_kecamatan: "Antar kecamatan di Kota Malang",
  dalam_kecamatan: "Dalam kecamatan yang sama",
};

export function buatFaktaKosong(peristiwa: PeristiwaId): Fakta {
  return {
    peristiwa,
    tanggal_kejadian: null,
    kecamatan_malang: null,
    hubungan_pelapor: null,
    status_pegawai: null,
    peserta_bpjs_kesehatan: null,
    peserta_bpjs_ketenagakerjaan: null,
    jenis_pernikahan: null,
    jenis_pindah: null,
  };
}

export function getTanggalRelatifWibIso(deltaHari: number): string {
  const sekarangWib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const utc = Date.UTC(
    sekarangWib.getUTCFullYear(),
    sekarangWib.getUTCMonth(),
    sekarangWib.getUTCDate() + deltaHari
  );
  return new Date(utc).toISOString().slice(0, 10);
}

const NAMA_BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function formatTanggalIsoPendek(tanggalIso: string | null): string {
  if (!tanggalIso) {
    return "Belum diisi";
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tanggalIso);
  if (!match) {
    return tanggalIso;
  }
  const tahun = match[1];
  const bulanIndex = Number(match[2]) - 1;
  const hari = Number(match[3]);
  const namaBulan = NAMA_BULAN_ID[bulanIndex];
  if (!namaBulan) {
    return tanggalIso;
  }
  return `${hari} ${namaBulan} ${tahun}`;
}
