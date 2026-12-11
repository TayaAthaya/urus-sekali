import { TanggalIsoSchema } from "@/lib/schemas";
import type { HasilTenggat, StatusTenggat } from "@/lib/rule-engine/types";

const MS_PER_HARI = 86_400_000;
const AMBANG_MENDESAK_HARI = 7;

function parseIsoKeUtcMs(tanggalIso: string, namaParam: string): number {
  const validasi = TanggalIsoSchema.safeParse(tanggalIso);
  if (!validasi.success) {
    throw new Error(
      `Format ${namaParam} tidak valid ("${tanggalIso}"): harus berupa tanggal kalender ISO YYYY-MM-DD.`
    );
  }
  const [tahunStr, bulanStr, hariStr] = tanggalIso.split("-");
  return Date.UTC(Number(tahunStr), Number(bulanStr) - 1, Number(hariStr));
}

function formatUtcMsKeIso(utcMs: number): string {
  const date = new Date(utcMs);
  const tahun = String(date.getUTCFullYear()).padStart(4, "0");
  const bulan = String(date.getUTCMonth() + 1).padStart(2, "0");
  const hari = String(date.getUTCDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function tanggalHariIniIsoUtc(): string {
  const now = new Date();
  return formatUtcMsKeIso(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
}

/**
 * Menghitung tanggal tenggat kalender pasti dan sisa hari secara deterministik
 * menggunakan aritmetika tanggal kalender UTC murni (bebas pergeseran zona waktu/DST).
 *
 * Mengembalikan `null` jika `tanggalKejadian` atau `tenggatHari` bernilai `null`.
 */
export function hitungTenggat(
  tanggalKejadian: string | null,
  tenggatHari: number | null,
  tanggalReferensi?: string
): HasilTenggat | null {
  if (tanggalKejadian === null || tenggatHari === null) {
    return null;
  }

  if (!Number.isInteger(tenggatHari) || tenggatHari < 0) {
    throw new Error(
      `Nilai tenggatHari tidak valid (${tenggatHari}): harus berupa bilangan bulat non-negatif.`
    );
  }

  const kejadianMs = parseIsoKeUtcMs(tanggalKejadian, "tanggalKejadian");
  const referensiIso = tanggalReferensi ?? tanggalHariIniIsoUtc();
  const referensiMs = parseIsoKeUtcMs(referensiIso, "tanggalReferensi");

  const tenggatMs = kejadianMs + tenggatHari * MS_PER_HARI;
  const tanggalTenggat = formatUtcMsKeIso(tenggatMs);
  const sisaHari = Math.round((tenggatMs - referensiMs) / MS_PER_HARI);
  const sudahLewat = sisaHari < 0;

  let status: StatusTenggat;
  if (sudahLewat) {
    status = "lewat";
  } else if (sisaHari <= AMBANG_MENDESAK_HARI) {
    status = "mendesak";
  } else {
    status = "aman";
  }

  return {
    tanggal_tenggat: tanggalTenggat,
    sisa_hari: sisaHari,
    sudah_lewat: sudahLewat,
    status,
  };
}
