import { z } from "zod";
import {
  DokumenDibawaSchema,
  DokumenDihasilkanSchema,
} from "@/lib/schemas/dokumen";
import {
  FaktaFieldSchema,
  PeristiwaIdSchema,
  TanggalIsoSchema,
  type FaktaField,
} from "@/lib/schemas/fakta";

export const OperatorKondisiSchema = z.enum(["eq", "neq", "in"]);

export const KondisiLeafSchema = z
  .object({
    field: FaktaFieldSchema,
    operator: OperatorKondisiSchema,
    value: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
  })
  .refine(
    (data) =>
      data.operator === "in"
        ? Array.isArray(data.value)
        : typeof data.value === "string",
    {
      message:
        'Operator "in" wajib memakai array string, sedangkan "eq"/"neq" wajib memakai string tunggal.',
      path: ["value"],
    }
  );

export interface KondisiLeaf {
  field: FaktaField;
  operator: "eq" | "neq" | "in";
  value: string | string[];
}

export type KondisiAktivasi =
  | KondisiLeaf
  | { all: KondisiAktivasi[] }
  | { any: KondisiAktivasi[] };

export const KondisiAktivasiSchema: z.ZodType<KondisiAktivasi> = z.lazy(() =>
  z.union([
    KondisiLeafSchema,
    z.object({ all: z.array(KondisiAktivasiSchema) }).strict(),
    z.object({ any: z.array(KondisiAktivasiSchema) }).strict(),
  ])
);

export const KanalLayananSchema = z.enum(["online", "offline", "hybrid"]);

export const InstansiSchema = z.object({
  id: z.string().trim().min(1),
  nama: z.string().trim().min(1),
  alamat: z.string().trim().min(1),
  jam_layanan: z.string().trim().min(1),
  maps_url: z.string().url(),
  kontak: z.string().trim().nullable().optional(),
  wilayah: z.string().trim().nullable().optional(),
});

export const SumberSchema = z.object({
  id: z.string().trim().min(1),
  prosedur_id: z.string().trim().min(1),
  url: z.string().url(),
  judul: z.string().trim().min(1),
  tanggal_verifikasi: TanggalIsoSchema,
  kurator: z.string().trim().nullable().optional(),
});

export const ProsedurSchema = z.object({
  id: z.string().trim().min(1),
  peristiwa_id: PeristiwaIdSchema,
  nama: z.string().trim().min(1),
  instansi_id: z.string().trim().min(1),
  kanal: KanalLayananSchema,
  estimasi_hari: z.number().int().nonnegative(),
  biaya: z.string().trim().min(1),
  tenggat_hari_dari_kejadian: z.number().int().nonnegative().nullable(),
  kondisi_aktivasi: KondisiAktivasiSchema,
  deskripsi: z.string().trim().min(1),
  petunjuk_tidak_tahu: z.string().trim().nullable().optional(),
  syarat_dokumen: z.array(DokumenDibawaSchema).optional(),
  hasil_dokumen: z.array(DokumenDihasilkanSchema).optional(),
  sumber: z.array(SumberSchema).optional(),
});

export type OperatorKondisi = z.infer<typeof OperatorKondisiSchema>;
export type KanalLayanan = z.infer<typeof KanalLayananSchema>;
export type Instansi = z.infer<typeof InstansiSchema>;
export type Sumber = z.infer<typeof SumberSchema>;
export type Prosedur = z.infer<typeof ProsedurSchema>;
