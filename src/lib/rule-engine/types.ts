// src/lib/rule-engine/types.ts
import { z } from 'zod';

export type PeristiwaId = 'kematian' | 'kelahiran' | 'pernikahan' | 'pindah';

export type NilaiFakta = string | number | boolean | null | undefined;
export type FaktaPengguna = Record<string, NilaiFakta>;

// Skema validasi output ekstraksi LLM maupun form manual
export const FaktaEkstraksiSchema = z.object({
  peristiwa_id: z.enum(['kematian', 'kelahiran', 'pernikahan', 'pindah']),
  tanggal_kejadian: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  kecamatan_malang: z.string().min(2).max(50).optional(),
  fakta: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.null()])
  ),
});

export type InputRencana = z.infer<typeof FaktaEkstraksiSchema>;

export interface AturanLeaf {
  field: string;
  op: 'eq' | 'neq' | 'in';
  value: string | number | boolean | Array<string | number | boolean>;
}

export type KondisiAktivasi =
  | { all: KondisiAktivasi[] }
  | { any: KondisiAktivasi[] }
  | AturanLeaf;

export interface DokumenItem {
  id: string;
  nama: string;
  keterangan: string;
  format_dokumen: string;
  wajib?: boolean;
  catatan?: string | null;
}

export interface SumberReferensi {
  id: string;
  judul: string;
  instansi_penerbit: string;
  nomor_peraturan?: string;
  tautan_resmi: string;
  tanggal_verifikasi: string;
}

export interface DefinisiProsedur {
  id: string;
  peristiwa_id: PeristiwaId;
  instansi_id: string;
  instansi_nama: string;
  nama: string;
  ringkasan: string;
  kanal: 'online' | 'offline' | 'hybrid';
  tautan_online?: string | null;
  estimasi_hari: number;
  biaya: string;
  tenggat_hari_dari_kejadian: number | null;
  wajib?: boolean;
  kondisi_aktivasi: KondisiAktivasi;
  kondisi_tidak_tahu_hint?: string | null;
  syarat_dokumen: DokumenItem[];
  hasil_dokumen: DokumenItem[];
  sumber_resmi?: SumberReferensi[];
  langkah_praktis?: string[];
  template_ids?: string[];
}

export interface OpsiKlarifikasi {
  value: string;
  label: string;
}

export interface PertanyaanKlarifikasi {
  field: string;
  pertanyaan: string;
  petunjuk?: string;
  opsi: OpsiKlarifikasi[];
  wajib?: boolean;
}

export interface LangkahTerurut {
  prosedur: DefinisiProsedur;
  tahap_level: number;
  urutan: number;
  kondisional: boolean;
  status: 'belum' | 'selesai' | 'kondisional';
  tenggat_kalender: string | null;
  prasyarat_prosedur_ids: string[];
}

export interface BerkasInstansi {
  instansi_id: string;
  instansi_nama: string;
  langkah_urutan: number[];
  dokumen_unik: DokumenItem[];
}

export interface HasilPetaUrusan {
  peristiwa_id: PeristiwaId;
  langkah: LangkahTerurut[];
  total_langkah: number;
  estimasi_hari_total: number;
  tenggat_terdekat: string | null;
  dokumen_utama: DokumenItem[];
  berkas_sekali_jalan: BerkasInstansi[];
}
