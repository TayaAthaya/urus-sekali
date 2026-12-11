import { NextResponse } from "next/server";
import { z } from "zod";
import { extractFakta } from "@/lib/ai/extract-fakta";
import { deteksiFaktaKurang } from "@/lib/rule-engine";

const IntakeRequestSchema = z
  .object({
    cerita: z
      .string()
      .trim()
      .min(5, "Cerita minimal 5 karakter.")
      .max(2000, "Cerita maksimal 2000 karakter."),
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

  const parsed = IntakeRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Input cerita tidak valid.",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const extraction = await extractFakta(parsed.data.cerita);
  if (extraction.fallbackRequired) {
    return NextResponse.json(
      {
        fakta: null,
        pertanyaanKlarifikasi: [],
        fallbackRequired: true,
        reason: extraction.reason,
      },
      { status: 200 }
    );
  }

  const pertanyaanKlarifikasi = deteksiFaktaKurang(
    extraction.fakta.peristiwa,
    extraction.fakta
  );

  return NextResponse.json(
    {
      fakta: extraction.fakta,
      pertanyaanKlarifikasi,
      fallbackRequired: false,
    },
    { status: 200 }
  );
}
