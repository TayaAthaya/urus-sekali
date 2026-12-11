import { z } from "zod";

export const DokumenSchema = z.object({
  id: z.string().trim().min(1),
  nama: z.string().trim().min(1),
  keterangan: z.string().trim().min(1),
});

export const ProsedurSyaratSchema = z.object({
  prosedur_id: z.string().trim().min(1),
  dokumen_id: z.string().trim().min(1),
  wajib: z.boolean().default(true),
  catatan: z.string().trim().nullable().optional(),
});

export const ProsedurHasilSchema = z.object({
  prosedur_id: z.string().trim().min(1),
  dokumen_id: z.string().trim().min(1),
});

export const DokumenDibawaSchema = z.object({
  id: z.string().trim().min(1),
  nama: z.string().trim().min(1),
  wajib: z.boolean(),
  catatan: z.string().trim().nullable().optional(),
});

export const DokumenDihasilkanSchema = z.object({
  id: z.string().trim().min(1),
  nama: z.string().trim().min(1),
});

export type Dokumen = z.infer<typeof DokumenSchema>;
export type ProsedurSyarat = z.infer<typeof ProsedurSyaratSchema>;
export type ProsedurHasil = z.infer<typeof ProsedurHasilSchema>;
export type DokumenDibawa = z.infer<typeof DokumenDibawaSchema>;
export type DokumenDihasilkan = z.infer<typeof DokumenDihasilkanSchema>;
