// src/lib/calendar-ics.ts
import { INSTANSI_LIST } from '@/data/kota-malang-kb';
import { HasilPetaUrusan, LangkahTerurut } from '@/lib/rule-engine/types';

const CRLF = '\r\n';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function hitungByteUtf8(teks: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(teks).length;
  }
  return unescape(encodeURIComponent(teks)).length;
}

function foldIcsLine(line: string): string {
  const maxOctets = 75;
  if (hitungByteUtf8(line) <= maxOctets) return line;

  const segments: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = maxOctets;

  for (const ch of Array.from(line)) {
    const chBytes = hitungByteUtf8(ch);
    if (currentBytes + chBytes > limit && current.length > 0) {
      segments.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
      limit = maxOctets;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }

  if (current.length > 0) {
    segments.push(current);
  }

  return segments.join(CRLF);
}

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

function parseIsoDateUtc(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function addDaysUtc(date: Date, days: number): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() + days
    )
  );
}

function formatIcsDate(date: Date): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(
    date.getUTCDate()
  )}`;
}

function formatDtstampUtc(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(
      date.getUTCDate()
    )}T` +
    `${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(
      date.getUTCSeconds()
    )}Z`
  );
}

function buatEventDariLangkah(
  langkah: LangkahTerurut,
  tanggalMulai: Date,
  dtstamp: string
): string[] {
  const tanggalSelesai = addDaysUtc(tanggalMulai, 1);
  const dtStart = formatIcsDate(tanggalMulai);
  const dtEnd = formatIcsDate(tanggalSelesai);

  const instansi = INSTANSI_LIST.find(
    (item) => item.id === langkah.prosedur.instansi_id
  );
  const lokasiPublik = instansi
    ? `${instansi.nama}, ${instansi.alamat}`
    : langkah.prosedur.instansi_nama;

  const daftarBerkas =
    langkah.prosedur.syarat_dokumen.length > 0
      ? langkah.prosedur.syarat_dokumen
          .map((dok) => `- ${dok.nama} (${dok.format_dokumen})`)
          .join('\n')
      : '- Cek rincian syarat di aplikasi UrusSekali';

  const deskripsi = [
    `Instansi tujuan: ${langkah.prosedur.instansi_nama}`,
    `Estimasi proses: ${langkah.prosedur.estimasi_hari} hari kerja | Biaya: ${langkah.prosedur.biaya}`,
    'Berkas yang perlu dibawa:',
    daftarBerkas,
  ].join('\n');

  const summary = `[UrusSekali] Langkah ${langkah.urutan}: ${langkah.prosedur.nama}`;
  const uid = `urussekali-${langkah.prosedur.id}-${dtStart}@urussekali.id`;

  return [
    'BEGIN:VEVENT',
    foldIcsLine(`UID:${uid}`),
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    foldIcsLine(`SUMMARY:${escapeIcsText(summary)}`),
    foldIcsLine(`LOCATION:${escapeIcsText(lokasiPublik)}`),
    foldIcsLine(`DESCRIPTION:${escapeIcsText(deskripsi)}`),
    'END:VEVENT',
  ];
}

export function buatKontenKalenderICS(hasilPeta: HasilPetaUrusan): string {
  const sekarang = new Date();
  const dtstamp = formatDtstampUtc(sekarang);
  const hariIniUtc = new Date(
    Date.UTC(
      sekarang.getFullYear(),
      sekarang.getMonth(),
      sekarang.getDate()
    )
  );

  const langkahBertenggat = hasilPeta.langkah.filter((item) =>
    Boolean(item.tenggat_kalender && parseIsoDateUtc(item.tenggat_kalender))
  );

  const baris: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UrusSekali//Peta Urusan Kota Malang//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Jadwal UrusSekali Kota Malang',
  ];

  if (langkahBertenggat.length > 0) {
    for (const item of langkahBertenggat) {
      const parsed = item.tenggat_kalender
        ? parseIsoDateUtc(item.tenggat_kalender)
        : null;
      if (parsed) {
        baris.push(...buatEventDariLangkah(item, parsed, dtstamp));
      }
    }
  } else {
    for (const item of hasilPeta.langkah) {
      const offsetHari = Math.max(0, item.tahap_level - 1);
      const tanggalJadwal = addDaysUtc(hariIniUtc, offsetHari);
      baris.push(...buatEventDariLangkah(item, tanggalJadwal, dtstamp));
    }
  }

  baris.push('END:VCALENDAR');
  return `${baris.join(CRLF)}${CRLF}`;
}

export function unduhKalenderICS(hasilPeta: HasilPetaUrusan): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const konten = buatKontenKalenderICS(hasilPeta);
  const blob = new Blob([konten], { type: 'text/calendar;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);

  const tautan = document.createElement('a');
  tautan.href = objectUrl;
  tautan.download = `jadwal-urussekali-${hasilPeta.peristiwa_id}.ics`;
  document.body.appendChild(tautan);
  tautan.click();
  document.body.removeChild(tautan);

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}
