// src/app/api/step-chat/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { INSTANSI_LIST, SEMUA_PROSEDUR } from '@/data/kota-malang-kb';
import { samarkanPII } from '@/lib/security/pii-masker';

const ChatRequestSchema = z.object({
  prosedurId: z.string().min(1),
  pertanyaan: z.string().min(2).max(500),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Pertanyaan tidak valid.' },
        { status: 400 }
      );
    }

    const pertanyaanAman = samarkanPII(parsed.data.pertanyaan);
    const proc = SEMUA_PROSEDUR.find((p) => p.id === parsed.data.prosedurId);
    if (!proc) {
      return NextResponse.json(
        { error: 'Prosedur tidak ditemukan.' },
        { status: 404 }
      );
    }

    const instansi = INSTANSI_LIST.find((i) => i.id === proc.instansi_id);
    const q = pertanyaanAman.toLowerCase();

    // Cek apabila GEMINI_API_KEY aktif untuk jawaban kontekstual berbasis fakta terkurasi
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const konteks = JSON.stringify({
          prosedur: proc.nama,
          ringkasan: proc.ringkasan,
          instansi: instansi?.nama ?? proc.instansi_nama,
          alamat: instansi?.alamat,
          jam_layanan: instansi?.jam_layanan,
          biaya: proc.biaya,
          estimasi_hari: proc.estimasi_hari,
          tenggat_hari: proc.tenggat_hari_dari_kejadian,
          syarat_dokumen: proc.syarat_dokumen.map(
            (d) => `${d.nama} (${d.format_dokumen})`
          ),
          langkah_praktis: proc.langkah_praktis,
          sumber_resmi: proc.sumber_resmi?.map((s) => s.judul),
        });

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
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
                      text: `Anda asisten informasi publik UrusSekali untuk Kota Malang. Jawab SINGKAT dan AKURAT hanya berdasarkan data terverifikasi berikut. Jangan mengarang aturan baru.\nData: ${konteks}\nPertanyaan warga: ${pertanyaanAman}`,
                    },
                  ],
                },
              ],
              generationConfig: { temperature: 0.2 },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const jawaban =
            data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          if (jawaban) {
            return NextResponse.json({
              jawaban,
              pertanyaanTersamarkan: pertanyaanAman,
              sumber: proc.sumber_resmi ?? [],
            });
          }
        }
      } catch {
        // Lanjut ke jawaban deterministik terkurasi
      }
    }

    // Jawaban deterministik berbasis data terkurasi (grounding 100%)
    let jawaban = '';
    if (/(biaya|bayar|gratis|tarif|harga)/.test(q)) {
      jawaban = `Biaya resmi untuk ${proc.nama} adalah ${proc.biaya}. Hindari perantara tidak resmi karena layanan kependudukan resmi di Kota Malang tidak dipungut biaya.`;
    } else if (/(syarat|dokumen|berkas|bawa|lampir)/.test(q)) {
      const daftar = proc.syarat_dokumen
        .map((d) => `- ${d.nama} (${d.format_dokumen})`)
        .join('\n');
      jawaban = `Dokumen yang harus disiapkan untuk ${proc.nama}:\n${daftar}`;
    } else if (/(jam|buka|tutup|alamat|lokasi|dimana|di mana|kantor)/.test(q)) {
      jawaban = `${proc.instansi_nama} berlokasi di ${
        instansi?.alamat ?? 'Kota Malang'
      }. Jam layanan: ${instansi?.jam_layanan ?? 'Hari kerja pukul 08.00 - 15.00 WIB'}.${
        proc.tautan_online
          ? ` Anda juga dapat mengakses kanal daring di ${proc.tautan_online}.`
          : ''
      }`;
    } else if (/(lama|estimasi|berapa hari|tenggat|batas|deadline)/.test(q)) {
      jawaban = `Estimasi penyelesaian ${proc.nama} sekitar ${
        proc.estimasi_hari
      } hari kerja.${
        proc.tenggat_hari_dari_kejadian !== null
          ? ` Batas pelaporan resmi adalah ${proc.tenggat_hari_dari_kejadian} hari kalender sejak tanggal kejadian.`
          : ''
      }`;
    } else if (/(online|daring|siapel|simkah|pandawa)/.test(q)) {
      jawaban =
        proc.kanal === 'offline'
          ? `Layanan ${proc.nama} dilakukan langsung secara tatap muka di ${proc.instansi_nama}.`
          : `${proc.nama} mendukung pengajuan daring/hybrid${
              proc.tautan_online ? ` melalui ${proc.tautan_online}` : ''
            }. Estimasi proses sekitar ${proc.estimasi_hari} hari kerja.`;
    } else {
      jawaban = `${proc.ringkasan} Proses ini diurus di ${
        proc.instansi_nama
      } dengan estimasi ${proc.estimasi_hari} hari kerja dan biaya ${
        proc.biaya
      }. Dokumen utama yang perlu dibawa antara lain: ${proc.syarat_dokumen
        .map((d) => d.nama)
        .join(', ')}.`;
    }

    return NextResponse.json({
      jawaban,
      pertanyaanTersamarkan: pertanyaanAman,
      sumber: proc.sumber_resmi ?? [],
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses pertanyaan langkah.' },
      { status: 500 }
    );
  }
}
