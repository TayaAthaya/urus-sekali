import type {
  DokumenDibawa,
  DokumenDihasilkan,
  FaktaField,
  InstansiRingkas,
  Prosedur,
  Sumber,
} from "@/lib/schemas";

export type StatusEvaluasiKondisi = "aktif" | "kondisional" | "tidak_aktif";

export interface HasilEvaluasiKondisi {
  berlaku: boolean;
  status: StatusEvaluasiKondisi;
  bersifat_kondisional: boolean;
  field_tidak_tahu: FaktaField[];
}

export interface ProsedurAktif<T extends Prosedur = Prosedur> {
  prosedur: T;
  evaluasi: HasilEvaluasiKondisi;
  bersifat_kondisional: boolean;
  petunjuk_tidak_tahu: string | null;
}

export interface OpsiPertanyaan {
  value: string;
  label: string;
}

export type TipePertanyaanKlarifikasi =
  | "tri_state"
  | "pilihan"
  | "tanggal"
  | "kecamatan";

export interface PertanyaanKlarifikasi {
  field: FaktaField;
  pertanyaan: string;
  tipe: TipePertanyaanKlarifikasi;
  opsi: OpsiPertanyaan[];
  petunjuk_tidak_tahu?: string;
}

export class SiklusGrafError extends Error {
  readonly prosedurTerlibat: string[];
  readonly jalurSiklus: string[];

  constructor(
    prosedurTerlibat: string[],
    jalurSiklus: string[],
    pesanTambahan?: string
  ) {
    const jalurText =
      jalurSiklus.length > 0
        ? jalurSiklus.join(" -> ")
        : prosedurTerlibat.join(", ");
    const pesan =
      pesanTambahan ??
      `Error kurasi data: terdeteksi siklus ketergantungan dokumen pada prosedur (${jalurText}). Perbaiki relasi prosedur_hasil dan prosedur_syarat agar membentuk DAG tanpa siklus.`;
    super(pesan);
    this.name = "SiklusGrafError";
    this.prosedurTerlibat = prosedurTerlibat;
    this.jalurSiklus = jalurSiklus;
  }
}

export interface HasilUrutanProsedur<T extends Prosedur = Prosedur> {
  prosedur: T;
  tahap_urutan: number;
  bisa_paralel: boolean;
  tergantung_pada: string[];
  dokumen_prasyarat: string[];
  alasan_urutan: string;
}

export type StatusTenggat = "aman" | "mendesak" | "lewat";

export interface HasilTenggat {
  tanggal_tenggat: string;
  sisa_hari: number;
  sudah_lewat: boolean;
  status: StatusTenggat;
}

export interface LangkahRingkasBerkasInput {
  instansi: {
    id: string;
    nama: string;
  };
  dokumen_dibawa: DokumenDibawa[];
  dokumen_dihasilkan?: DokumenDihasilkan[];
}

export interface ProsedurDenganRelasi extends Prosedur {
  instansi: InstansiRingkas;
  syarat_dokumen: DokumenDibawa[];
  hasil_dokumen: DokumenDihasilkan[];
  sumber: Sumber[];
}
