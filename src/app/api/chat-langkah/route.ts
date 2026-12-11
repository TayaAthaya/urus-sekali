import { NextResponse } from "next/server";
import { z } from "zod";
import { jawabPertanyaanLangkah } from "@/lib/ai/rag";

const ChatLangkahRequestSchema = z
  .object({
    prosedur_id: z
      .string()
      .trim()
      .min(1, "prosedur_id wajib diisi.")
      .max(120, "prosedur_id terlalu panjang."),
    pertanyaan: z
      .string()
      .trim()
      .min(3, "Pertanyaan minimal 3 karakter.")
      .max(500, "Pertanyaan maksimal 500 karakter."),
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

  const parsed = ChatLangkahRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Input pertanyaan tidak valid.",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const result = await jawabPertanyaanLangkah(
    parsed.data.prosedur_id,
    parsed.data.pertanyaan
  );

  return NextResponse.json(
    {
      jawaban: result.jawaban,
      sitasi: result.sitasi,
      ditolak: result.ditolak,
      kontakInstansi: result.kontakInstansi,
    },
    { status: 200 }
  );
}
