// src/app/api/laporan-perubahan/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { samarkanPII } from '@/lib/security/pii-masker';
import { getSupabaseAdmin } from '@/lib/supabase/server';

const LaporanSchema = z.object({
  prosedurId: z.string().min(1),
  prosedurNama: z.string().min(1),
  deskripsiPerbedaan: z.string().min(10).max(600),
  sumberInformasi: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LaporanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Mohon isi keterangan perbedaan minimal 10 karakter.' },
        { status: 400 }
      );
    }

    const laporanBersih = {
      id: `lap-${Date.now().toString(36)}`,
      prosedurId: parsed.data.prosedurId,
      prosedurNama: parsed.data.prosedurNama,
      deskripsiPerbedaan: samarkanPII(parsed.data.deskripsiPerbedaan),
      sumberInformasi: parsed.data.sumberInformasi
        ? samarkanPII(parsed.data.sumberInformasi)
        : undefined,
      status: 'baru' as const,
      dibuatPada: new Date().toISOString(),
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data, error } = await supabase
        .from('laporan_perubahan')
        .insert({
          prosedur_id: laporanBersih.prosedurId,
          deskripsi_perbedaan: laporanBersih.deskripsiPerbedaan,
          sumber_informasi: laporanBersih.sumberInformasi ?? null,
          status: 'baru',
        })
        .select('id, dibuat_pada')
        .single();

      if (!error && data) {
        laporanBersih.id = data.id;
        laporanBersih.dibuatPada = data.dibuat_pada;
      }
    }

    return NextResponse.json({
      berhasil: true,
      laporan: laporanBersih,
      pesan:
        'Laporan perubahan tercatat untuk ditinjau kurator tanpa menyimpan data pribadi Anda.',
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengirim laporan perubahan.' },
      { status: 500 }
    );
  }
}
