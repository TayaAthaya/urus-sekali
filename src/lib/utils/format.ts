// src/lib/utils/format.ts

const BULAN_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatTanggalIndonesia(iso?: string | null): string {
  if (!iso) return 'Belum ditentukan';
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return iso;
  const tahun = Number(match[1]);
  const bulan = Number(match[2]) - 1;
  const hari = Number(match[3]);
  return `${hari} ${BULAN_ID[bulan] ?? match[2]} ${tahun}`;
}

export function dapatkanTanggalLokalIso(tanggal: Date = new Date()): string {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
  const hari = String(tanggal.getDate()).padStart(2, '0');
  return `${tahun}-${bulan}-${hari}`;
}

export function hitungSisaHari(
  tenggatIso: string | null,
  referensiIso?: string
): number | null {
  if (!tenggatIso) return null;
  const target = new Date(`${tenggatIso.slice(0, 10)}T00:00:00Z`);
  const referensi = referensiIso
    ? referensiIso.slice(0, 10)
    : dapatkanTanggalLokalIso();
  const now = new Date(`${referensi}T00:00:00Z`);
  const diffMs = target.getTime() - now.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatSisaHariLabel(sisa: number | null): string {
  if (sisa === null) return 'Tanpa batas waktu ketat';
  if (sisa < 0) return `Terlambat ${Math.abs(sisa)} hari`;
  if (sisa === 0) return 'Batas hari ini';
  return `Sisa ${sisa} hari`;
}

export function buatTokenAksesAnonim(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
