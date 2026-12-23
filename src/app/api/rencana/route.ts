// src/app/api/rencana/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabase/server';

const LangkahInputSchema = z.object({
  prosedur_id: z.string().min(1),
  tahap_level: z.number().int().min(1),
  urutan: z.number().int().min(1),
  status: z.enum(['belum', 'selesai', 'kondisional']),
  tenggat_kalender: z.string().nullable().optional(),
});

const BuatRencanaSchema = z.object({
  token_akses: z.string().min(8),
  peristiwa_id: z.string().min(1),
  tanggal_kejadian: z.string().nullable().optional(),
  kecamatan_malang: z.string().nullable().optional(),
  fakta: z.record(z.string(), z.unknown()).default({}),
  langkah: z.array(LangkahInputSchema).default([]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = BuatRencanaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Payload rencana tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({
        berhasil: true,
        tersimpan_cloud: false,
        token_akses: parsed.data.token_akses,
      });
    }

    const { data: rencanaRow, error: rencanaError } = await supabase
      .from('rencana')
      .insert({
        token_akses: parsed.data.token_akses,
        peristiwa_id: parsed.data.peristiwa_id,
        tanggal_kejadian: parsed.data.tanggal_kejadian || null,
        kecamatan_malang: parsed.data.kecamatan_malang || null,
        fakta: parsed.data.fakta,
      })
      .select('id, token_akses')
      .single();

    if (rencanaError || !rencanaRow) {
      return NextResponse.json(
        { error: 'Gagal menyimpan rencana ke database.' },
        { status: 500 }
      );
    }

    if (parsed.data.langkah.length > 0) {
      const langkahRows = parsed.data.langkah.map((item) => ({
        rencana_id: rencanaRow.id,
        prosedur_id: item.prosedur_id,
        tahap_level: item.tahap_level,
        urutan: item.urutan,
        status: item.status,
        tenggat_kalender: item.tenggat_kalender || null,
      }));

      const { error: langkahError } = await supabase
        .from('rencana_langkah')
        .insert(langkahRows);

      if (langkahError) {
        return NextResponse.json(
          { error: 'Rencana tersimpan, tetapi gagal menyimpan daftar langkah.' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      berhasil: true,
      tersimpan_cloud: true,
      id: rencanaRow.id,
      token_akses: rencanaRow.token_akses,
    });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses rencana.' },
      { status: 500 }
    );
  }
}
