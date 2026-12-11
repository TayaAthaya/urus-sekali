import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCachedPetaByFaktaHash,
  getProsedurByPeristiwa,
  hashFaktaKanonik,
  saveRencana,
  setCachedPetaByFaktaHash,
} from "@/lib/db";
import { SiklusGrafError, susunPetaUrusan } from "@/lib/rule-engine";
import { FaktaSchema } from "@/lib/schemas";

const PetaUrusanRequestSchema = z
  .object({
    fakta: FaktaSchema,
  })
  .strict();

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const parsed = PetaUrusanRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Data fakta tidak valid atau mengandung field identitas yang dilarang (UU PDP).",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    const { fakta } = parsed.data;
    const faktaHash = hashFaktaKanonik(fakta);
    const cachedPeta = getCachedPetaByFaktaHash(faktaHash);

    let petaUrusan = cachedPeta;
    let fromCache = false;

    if (petaUrusan) {
      fromCache = true;
    } else {
      const prosedurList = await getProsedurByPeristiwa(fakta.peristiwa);
      petaUrusan = susunPetaUrusan(fakta, prosedurList);
      setCachedPetaByFaktaHash(faktaHash, petaUrusan);
    }

    const stored = await saveRencana(fakta, petaUrusan);

    return NextResponse.json(
      {
        token_akses: stored.token_akses,
        petaUrusan: stored.petaUrusan,
        fromCache,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof SiklusGrafError) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { error: "Gagal menyusun dan menyimpan Peta Urusan." },
      { status: 500 }
    );
  }
}
