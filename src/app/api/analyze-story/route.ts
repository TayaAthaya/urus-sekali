// src/app/api/analyze-story/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ekstrakFaktaDariNarasi } from '@/lib/rule-engine/narrative-parser';
import { FaktaEkstraksiSchema } from '@/lib/rule-engine/types';
import { deteksiPII, samarkanPII } from '@/lib/security/pii-masker';

const RequestSchema = z.object({
  narasi: z.string().min(5).max(1000),
  tanggal_referensi: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Narasi cerita terlalu pendek atau format tidak valid.' },
        { status: 400 }
      );
    }

    const piiInfo = deteksiPII(parsed.data.narasi);
    const narasiTersamarkan = samarkanPII(parsed.data.narasi);
    const fallback = ekstrakFaktaDariNarasi(
      narasiTersamarkan,
      parsed.data.tanggal_referensi
    );

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const prompt = `Ekstrak fakta dari cerita warga Kota Malang berikut (sudah disamarkan PII) ke JSON murni tanpa markdown:
{"peristiwa_id":"kematian|kelahiran|pernikahan|pindah","tanggal_kejadian":"YYYY-MM-DD (opsional)","kecamatan_malang":"Klojen|Blimbing|Kedungkandang|Sukun|Lowokwaru (opsional)","fakta":{}}
Cerita: ${narasiTersamarkan}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
                temperature: 0.1,
              },
            }),
          }
        );

        if (res.ok) {
          const json = await res.json();
          const textOut =
            json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          if (textOut) {
            const candidate = JSON.parse(textOut);
            const validated = FaktaEkstraksiSchema.safeParse(candidate);
            if (validated.success) {
              return NextResponse.json({
                narasiTersamarkan,
                piiDisamarkan: piiInfo,
                inputRencana: {
                  ...fallback.inputRencana,
                  ...validated.data,
                  fakta: {
                    ...fallback.inputRencana.fakta,
                    ...validated.data.fakta,
                  },
                },
                sumberEkstraksi: 'llm-tervalidasi',
              });
            }
          }
        }
      } catch {
        // Fallback deterministik tetap menjamin respons akurat
      }
    }

    return NextResponse.json({
      narasiTersamarkan,
      piiDisamarkan: piiInfo,
      inputRencana: fallback.inputRencana,
      sumberEkstraksi: 'rule-parser-lokal',
    });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menganalisis cerita.' },
      { status: 500 }
    );
  }
}
