import { z } from "zod";
import {
  DokumenDibawaSchema,
  DokumenDihasilkanSchema,
} from "@/lib/schemas/dokumen";
import { TanggalIsoSchema } from "@/lib/schemas/fakta";
import { KanalLayananSchema } from "@/lib/schemas/prosedur";

export const InstansiRingkasSchema = z.object({
  id: z.string().trim().min(1),
  nama: z.string().trim().min(1),
  alamat: z.string().trim().min(1),
  jam_layanan: z.string().trim().min(1),
  maps_url: z.string().url(),
});

export const SumberRingkasSchema = z.object({
  judul: z.string().trim().min(1),
  url: z.string().url(),
  tanggal_verifikasi: TanggalIsoSchema,
});

export const LangkahPetaSchema = z.object({
  prosedur_id: z.string().trim().min(1),
  nama: z.string().trim().min(1),
  instansi: InstansiRingkasSchema,
  kanal: KanalLayananSchema,
  tahap_urutan: z.number().int().positive(),
  bisa_paralel: z.boolean(),
  bersifat_kondisional: z.boolean(),
  alasan_urutan: z.string().trim().min(1),
  dokumen_dibawa: z.array(DokumenDibawaSchema),
  dokumen_dihasilkan: z.array(DokumenDihasilkanSchema),
  estimasi_hari: z.number().int().nonnegative(),
  biaya: z.string().trim().min(1),
  tenggat_tanggal: TanggalIsoSchema.nullable(),
  sumber: SumberRingkasSchema,
  selesai: z.boolean().default(false),
});

export const BerkasSekaliJalanSchema = z.object({
  instansi_nama: z.string().trim().min(1),
  dokumen_gabungan: z.array(z.string().trim().min(1)),
});

export const PetaUrusanSchema = z.object({
  ringkasan: z.object({
    total_urusan: z.number().int().nonnegative(),
    total_instansi: z.number().int().nonnegative(),
    tenggat_terdekat: TanggalIsoSchema.nullable(),
    berkas_sekali_jalan: z.array(BerkasSekaliJalanSchema),
  }),
  langkah: z.array(LangkahPetaSchema),
});

/** Alias sesuai penamaan di AGENTS.md Bagian 5 */
export const PetaUrusanOutputSchema = PetaUrusanSchema;

export type InstansiRingkas = z.infer<typeof InstansiRingkasSchema>;
export type SumberRingkas = z.infer<typeof SumberRingkasSchema>;
export type LangkahPeta = z.infer<typeof LangkahPetaSchema>;
export type BerkasSekaliJalan = z.infer<typeof BerkasSekaliJalanSchema>;
export type PetaUrusan = z.infer<typeof PetaUrusanSchema>;
export type PetaUrusanOutput = z.infer<typeof PetaUrusanOutputSchema>;
