import { NextResponse } from "next/server";
import { z } from "zod";
import { jelaskanProsedur } from "@/lib/ai/rag";

const JelaskanRequestSchema = z
  .object({
    prosedur_id: z
      .string()
      .trim()
      .min(1, "prosedur_id wajib diisi.")
      .max(120, "prosedur_id terlalu panjang."),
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

  const parsed = JelaskanRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Input prosedur_id tidak valid.",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const result = await jelaskanProsedur(parsed.data.prosedur_id);

  return NextResponse.json(
    {
      penjelasan: result.penjelasan,
      sitasi: result.sitasi,
      ditolak: result.ditolak,
      kontakInstansi: result.kontakInstansi,
      fromCache: result.fromCache,
    },
    { status: 200 }
  );
}
