// src/app/api/rencana/[token]/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabase/server';

const UpdateLangkahSchema = z.object({
  prosedur_id: z.string().min(1),
  status: z.enum(['belum', 'selesai', 'kondisional']),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase belum dikonfigurasi.' },
        { status: 503 }
      );
    }

    const { data: rencana, error } = await supabase
      .from('rencana')
      .select(
        'id, token_akses, peristiwa_id, tanggal_kejadian, kecamatan_malang, fakta, dibuat_pada, diperbarui_pada, rencana_langkah(prosedur_id, tahap_level, urutan, status, tenggat_kalender)'
      )
      .eq('token_akses', token)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: 'Gagal memuat rencana dari database.' },
        { status: 500 }
      );
    }

    if (!rencana) {
      return NextResponse.json(
        { error: 'Rencana tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ rencana });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memuat rencana.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const body = await req.json();
    const parsed = UpdateLangkahSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Data pembaruan langkah tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({
        berhasil: true,
        tersimpan_cloud: false,
      });
    }

    const { data: rencana, error: findError } = await supabase
      .from('rencana')
      .select('id')
      .eq('token_akses', token)
      .maybeSingle();

    if (findError || !rencana) {
      return NextResponse.json(
        { error: 'Rencana tidak ditemukan.' },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();

    const { error: updateError } = await supabase
      .from('rencana_langkah')
      .update({
        status: parsed.data.status,
        diperbarui_pada: now,
      })
      .eq('rencana_id', rencana.id)
      .eq('prosedur_id', parsed.data.prosedur_id);

    if (updateError) {
      return NextResponse.json(
        { error: 'Gagal memperbarui status langkah.' },
        { status: 500 }
      );
    }

    await supabase
      .from('rencana')
      .update({ diperbarui_pada: now })
      .eq('id', rencana.id);

    return NextResponse.json({
      berhasil: true,
      tersimpan_cloud: true,
    });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui langkah.' },
      { status: 500 }
    );
  }
}
