import type { KanalLayanan } from "@/lib/schemas";

const NAMA_BULAN_PANJANG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const NAMA_BULAN_SINGKAT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MS_PER_HARI = 86_400_000;

export type StatusTenggatTampilan =
  | "tanpa_tenggat"
  | "aman"
  | "mendesak"
  | "lewat";

export interface InfoTenggatTampilan {
  tanggalTampil: string;
  labelSisaHari: string | null;
  status: StatusTenggatTampilan;
}

export function formatTanggalIndonesia(iso: string | null): string {
  if (!iso) {
    return "Tidak ada batas waktu";
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) {
    return iso;
  }
  const tahun = match[1];
  const bulan = NAMA_BULAN_PANJANG[Number(match[2]) - 1];
  const hari = Number(match[3]);
  if (!bulan) {
    return iso;
  }
  return `${hari} ${bulan} ${tahun}`;
}

export function formatTanggalSingkat(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) {
    return iso;
  }
  const tahun = match[1];
  const bulan = NAMA_BULAN_SINGKAT[Number(match[2]) - 1];
  const hari = Number(match[3]);
  if (!bulan) {
    return iso;
  }
  return `${hari} ${bulan} ${tahun}`;
}

export function formatKanalLayanan(kanal: KanalLayanan): {
  label: string;
  kelasBadge: string;
} {
  switch (kanal) {
    case "online":
      return {
        label: "Layanan Online",
        kelasBadge: "bg-[#ecfdf3] text-[#166534] border-[#166534]/25",
      };
    case "hybrid":
      return {
        label: "Online / Tatap Muka",
        kelasBadge: "bg-[#eff4ff] text-[#1e40af] border-[#1e40af]/25",
      };
    case "offline":
      return {
        label: "Tatap Muka di Kantor",
        kelasBadge: "bg-[#eceff4] text-[#374151] border-[#111827]/15",
      };
  }
}

export function formatEstimasiHari(estimasiHari: number): string {
  if (estimasiHari <= 0) {
    return "Selesai di hari yang sama";
  }
  if (estimasiHari === 1) {
    return "Sekitar 1 hari kerja";
  }
  return `Sekitar ${estimasiHari} hari kerja`;
}

export function pisahAlasanDanKondisional(alasanUrutan: string): {
  alasanUtama: string;
  caraCekKondisional: string | null;
} {
  const match = /^(.*?)\s*\[Kondisional[^\]]*cara cek:\s*(.+?)\]\s*$/i.exec(
    alasanUrutan
  );
  if (!match) {
    return {
      alasanUtama: alasanUrutan.replace(/\s*—\s*/g, ", "),
      caraCekKondisional: null,
    };
  }
  return {
    alasanUtama: match[1].trim().replace(/\s*—\s*/g, ", "),
    caraCekKondisional: match[2].trim().replace(/\s*—\s*/g, ", "),
  };
}

function parseIsoKeUtcMs(iso: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) {
    return null;
  }
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/**
 * Memformat label tampilan tenggat dari `tenggat_tanggal` respons API
 * dibandingkan dengan `tanggalHariIniIso` (yang diisi di `useEffect` pada client).
 */
export function formatInfoTenggatTampilan(
  tenggatTanggal: string | null,
  tanggalHariIniIso: string | null
): InfoTenggatTampilan {
  if (!tenggatTanggal) {
    return {
      tanggalTampil: "Tidak ada batas waktu",
      labelSisaHari: null,
      status: "tanpa_tenggat",
    };
  }

  const tanggalTampil = formatTanggalIndonesia(tenggatTanggal);
  if (!tanggalHariIniIso) {
    return {
      tanggalTampil,
      labelSisaHari: null,
      status: "aman",
    };
  }

  const tenggatMs = parseIsoKeUtcMs(tenggatTanggal);
  const hariIniMs = parseIsoKeUtcMs(tanggalHariIniIso);
  if (tenggatMs === null || hariIniMs === null) {
    return {
      tanggalTampil,
      labelSisaHari: null,
      status: "aman",
    };
  }

  const selisihHari = Math.round((tenggatMs - hariIniMs) / MS_PER_HARI);

  if (selisihHari < 0) {
    return {
      tanggalTampil,
      labelSisaHari: `Sudah lewat ${Math.abs(selisihHari)} hari`,
      status: "lewat",
    };
  }

  if (selisihHari === 0) {
    return {
      tanggalTampil,
      labelSisaHari: "Batas waktu hari ini",
      status: "mendesak",
    };
  }

  if (selisihHari <= 7) {
    return {
      tanggalTampil,
      labelSisaHari: `Sisa ${selisihHari} hari (mendesak)`,
      status: "mendesak",
    };
  }

  return {
    tanggalTampil,
    labelSisaHari: `Sisa ${selisihHari} hari`,
    status: "aman",
  };
}
