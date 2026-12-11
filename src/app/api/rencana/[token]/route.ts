import { NextResponse } from "next/server";
import { z } from "zod";
import { getRencanaByToken } from "@/lib/db";

const TokenParamSchema = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{16,128}$/i, "Format token akses tidak valid.");

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
): Promise<NextResponse> {
  const { token } = await context.params;
  const parsedToken = TokenParamSchema.safeParse(token);

  if (!parsedToken.success) {
    return NextResponse.json(
      { error: "Token akses tidak valid." },
      { status: 400 }
    );
  }

  try {
    const stored = await getRencanaByToken(parsedToken.data);
    if (!stored) {
      return NextResponse.json(
        { error: "Rencana Peta Urusan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        token_akses: stored.token_akses,
        fakta: stored.fakta,
        petaUrusan: stored.petaUrusan,
        dibuat_pada: stored.dibuat_pada,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data rencana." },
      { status: 500 }
    );
  }
}
