import { createHash, randomBytes } from "node:crypto";
import { susunPetaUrusan } from "@/lib/rule-engine";
import {
  FaktaSchema,
  PetaUrusanSchema,
  type Fakta,
  type PetaUrusan,
} from "@/lib/schemas";
import { getProsedurByPeristiwa } from "@/lib/db/prosedur-repository";
import { getSupabaseAdminClient } from "@/lib/db/supabase-client";

export interface StoredRencana {
  token_akses: string;
  fakta: Fakta;
  petaUrusan: PetaUrusan;
  dibuat_pada: string;
}

interface MemoryStore {
  byToken: Map<string, StoredRencana>;
  cacheByFaktaHash: Map<string, PetaUrusan>;
}

const globalForStore = globalThis as typeof globalThis & {
  __urusSekaliRencanaStore?: MemoryStore;
};

function getMemoryStore(): MemoryStore {
  if (!globalForStore.__urusSekaliRencanaStore) {
    globalForStore.__urusSekaliRencanaStore = {
      byToken: new Map<string, StoredRencana>(),
      cacheByFaktaHash: new Map<string, PetaUrusan>(),
    };
  }
  return globalForStore.__urusSekaliRencanaStore;
}

/**
 * Menghasilkan hash SHA-256 deterministik dari kombinasi fakta non-identitas
 * untuk keperluan cache hasil rule engine.
 */
export function hashFaktaKanonik(fakta: Fakta): string {
  const faktaValid = FaktaSchema.parse(fakta);
  const sortedEntries = Object.keys(faktaValid)
    .sort()
    .map((key) => [key, faktaValid[key as keyof Fakta]]);
  const canonicalJson = JSON.stringify(Object.fromEntries(sortedEntries));
  return createHash("sha256").update(canonicalJson).digest("hex");
}

export function generateTokenAkses(): string {
  return randomBytes(32).toString("hex");
}

export function getCachedPetaByFaktaHash(faktaHash: string): PetaUrusan | null {
  const cached = getMemoryStore().cacheByFaktaHash.get(faktaHash);
  return cached ?? null;
}

export function setCachedPetaByFaktaHash(
  faktaHash: string,
  petaUrusan: PetaUrusan
): void {
  const validPeta = PetaUrusanSchema.parse(petaUrusan);
  getMemoryStore().cacheByFaktaHash.set(faktaHash, validPeta);
}

/**
 * Menyimpan rencana non-PII dengan `token_akses` unik ke Supabase (bila tersedia)
 * serta cache memori sementara untuk akses lokal & read-through cepat.
 */
export async function saveRencana(
  fakta: Fakta,
  petaUrusan: PetaUrusan
): Promise<StoredRencana> {
  const faktaValid = FaktaSchema.parse(fakta);
  const petaValid = PetaUrusanSchema.parse(petaUrusan);
  const tokenAkses = generateTokenAkses();
  const dibuatPada = new Date().toISOString();

  const stored: StoredRencana = {
    token_akses: tokenAkses,
    fakta: faktaValid,
    petaUrusan: petaValid,
    dibuat_pada: dibuatPada,
  };

  const store = getMemoryStore();
  store.byToken.set(tokenAkses, stored);
  store.cacheByFaktaHash.set(hashFaktaKanonik(faktaValid), petaValid);

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data: rencanaRow, error: rencanaError } = await supabase
      .from("rencana")
      .insert({
        token_akses: tokenAkses,
        fakta: faktaValid,
      })
      .select("id, dibuat_pada")
      .single();

    if (rencanaError || !rencanaRow) {
      throw new Error(
        `Gagal menyimpan rencana ke Supabase: ${rencanaError?.message ?? "unknown error"}`
      );
    }

    if (petaValid.langkah.length > 0) {
      const langkahRows = petaValid.langkah.map((langkah) => ({
        rencana_id: rencanaRow.id as string,
        prosedur_id: langkah.prosedur_id,
        urutan: langkah.tahap_urutan,
        tenggat: langkah.tenggat_tanggal,
        status: langkah.selesai
          ? "selesai"
          : langkah.bersifat_kondisional
            ? "kondisional"
            : "belum",
      }));

      const { error: langkahError } = await supabase
        .from("rencana_langkah")
        .insert(langkahRows);

      if (langkahError) {
        throw new Error(
          `Gagal menyimpan langkah rencana ke Supabase: ${langkahError.message}`
        );
      }
    }

    stored.dibuat_pada = (rencanaRow.dibuat_pada as string) ?? dibuatPada;
  }

  return stored;
}

interface SupabaseRencanaRow {
  id: string;
  token_akses: string;
  fakta: unknown;
  dibuat_pada: string;
  rencana_langkah?: Array<{
    prosedur_id: string;
    status: "belum" | "selesai" | "kondisional";
  }> | null;
}

/**
 * Mengambil ulang rencana & Peta Urusan berdasarkan `token_akses`.
 */
export async function getRencanaByToken(
  tokenAkses: string
): Promise<StoredRencana | null> {
  const fromMemory = getMemoryStore().byToken.get(tokenAkses);
  if (fromMemory) {
    return fromMemory;
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("rencana")
    .select(
      `
      id,
      token_akses,
      fakta,
      dibuat_pada,
      rencana_langkah (
        prosedur_id,
        status
      )
    `
    )
    .eq("token_akses", tokenAkses)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal membaca rencana dari Supabase: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  const row = data as unknown as SupabaseRencanaRow;
  const faktaValid = FaktaSchema.parse(row.fakta);
  const prosedurList = await getProsedurByPeristiwa(faktaValid.peristiwa);
  const petaDasar = susunPetaUrusan(faktaValid, prosedurList);

  const statusByProsedurId = new Map(
    (row.rencana_langkah ?? []).map((item) => [item.prosedur_id, item.status])
  );

  const petaTersinkron: PetaUrusan = PetaUrusanSchema.parse({
    ...petaDasar,
    langkah: petaDasar.langkah.map((langkah) => ({
      ...langkah,
      selesai: statusByProsedurId.get(langkah.prosedur_id) === "selesai",
    })),
  });

  const stored: StoredRencana = {
    token_akses: row.token_akses,
    fakta: faktaValid,
    petaUrusan: petaTersinkron,
    dibuat_pada: row.dibuat_pada,
  };

  getMemoryStore().byToken.set(tokenAkses, stored);
  return stored;
}
