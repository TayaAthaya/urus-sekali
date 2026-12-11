// src/app/api/transcribe-audio/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { samarkanPII } from '@/lib/security/pii-masker';

const MAX_BASE64_LENGTH = 7_000_000; // ~5 MB audio

const TranscribeRequestSchema = z.object({
  audioBase64: z.string().min(100).max(MAX_BASE64_LENGTH),
  mimeType: z.string().min(5).max(80),
});

interface GeminiCandidatePart {
  text?: string;
}

interface GeminiCandidate {
  content?: {
    parts?: GeminiCandidatePart[];
  };
}

interface GeminiGenerateResponse {
  candidates?: GeminiCandidate[];
}

function normalisasiMimeType(raw: string): string {
  const base = raw.split(';')[0]?.trim().toLowerCase() ?? 'audio/webm';
  const diizinkan = new Set([
    'audio/webm',
    'audio/mp4',
    'audio/ogg',
    'audio/wav',
    'audio/mpeg',
    'audio/aac',
    'audio/flac',
  ]);
  return diizinkan.has(base) ? base : 'audio/webm';
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    const parsed = TranscribeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Rekaman suara terlalu singkat atau ukuran tidak valid.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Layanan transkripsi suara belum aktif di server (GEMINI_API_KEY belum terpasang).',
        },
        { status: 503 }
      );
    }

    const mimeType = normalisasiMimeType(parsed.data.mimeType);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Transkripsikan rekaman suara berbahasa Indonesia berikut menjadi teks paragraf singkat yang rapi dan akurat. Kembalikan HANYA teks hasil transkripsi tanpa tanda kutip, tanpa awalan, dan tanpa komentar tambahan. Jika tidak ada ucapan manusia yang terdengar jelas, kembalikan string kosong.',
                },
                {
                  inlineData: {
                    mimeType,
                    data: parsed.data.audioBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
          },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Gagal memproses rekaman suara. Silakan coba lagi.' },
        { status: 502 }
      );
    }

    const data = (await res.json()) as GeminiGenerateResponse;
    const mentah = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';

    if (!mentah) {
      return NextResponse.json(
        {
          error:
            'Suara belum terdengar jelas. Coba bicara lebih dekat ke mikrofon lalu ulangi.',
        },
        { status: 422 }
      );
    }

    const teksAman = samarkanPII(mentah);

    return NextResponse.json({
      teks: teksAman,
    });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kendala saat memproses rekaman suara.' },
      { status: 500 }
    );
  }
}
