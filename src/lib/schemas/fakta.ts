import { z } from "zod";

export const PeristiwaIdSchema = z.enum([
  "kelahiran",
  "pernikahan",
  "kematian",
  "pindah_domisili",
]);

export const KecamatanMalangSchema = z.enum([
  "Blimbing",
  "Kedungkandang",
  "Klojen",
  "Lowokwaru",
  "Sukun",
]);

export const JawabanTriStateSchema = z.enum(["ya", "tidak", "tidak_tahu"]);

export const StatusPegawaiSchema = z.enum([
  "pns_aktif",
  "pensiunan_pns",
  "swasta",
  "mandiri",
  "tidak_bekerja",
  "tidak_tahu",
]);

export const JenisPernikahanSchema = z.enum([
  "islam_kua",
  "non_islam_dukcapil",
  "beda_agama",
]);

export const JenisPindahSchema = z.enum([
  "antar_kota",
  "antar_kecamatan",
  "dalam_kecamatan",
]);

function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const TanggalIsoSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
  .refine(isValidIsoDate, "Tanggal kalender tidak valid");

/**
 * Kontrak data Fakta non-identitas (UU PDP).
 * Menggunakan .strict() agar atribut PII (seperti nama_lengkap, nik, no_kk, alamat_detail)
 * ditolak secara otomatis saat validasi.
 */
export const FaktaSchema = z
  .object({
    peristiwa: PeristiwaIdSchema,
    tanggal_kejadian: TanggalIsoSchema.nullable(),
    kecamatan_malang: KecamatanMalangSchema.nullable(),
    hubungan_pelapor: z.string().trim().min(1).max(60).nullable(),

    // Atribut kondisional (null jika belum diketahui dari cerita)
    status_pegawai: StatusPegawaiSchema.nullable(),
    peserta_bpjs_kesehatan: JawabanTriStateSchema.nullable(),
    peserta_bpjs_ketenagakerjaan: JawabanTriStateSchema.nullable(),
    jenis_pernikahan: JenisPernikahanSchema.nullable(),
    jenis_pindah: JenisPindahSchema.nullable(),
  })
  .strict();

export const FaktaFieldSchema = z.enum([
  "peristiwa",
  "tanggal_kejadian",
  "kecamatan_malang",
  "hubungan_pelapor",
  "status_pegawai",
  "peserta_bpjs_kesehatan",
  "peserta_bpjs_ketenagakerjaan",
  "jenis_pernikahan",
  "jenis_pindah",
]);

export type PeristiwaId = z.infer<typeof PeristiwaIdSchema>;
export type KecamatanMalang = z.infer<typeof KecamatanMalangSchema>;
export type JawabanTriState = z.infer<typeof JawabanTriStateSchema>;
export type StatusPegawai = z.infer<typeof StatusPegawaiSchema>;
export type JenisPernikahan = z.infer<typeof JenisPernikahanSchema>;
export type JenisPindah = z.infer<typeof JenisPindahSchema>;
export type Fakta = z.infer<typeof FaktaSchema>;
export type FaktaField = z.infer<typeof FaktaFieldSchema>;
