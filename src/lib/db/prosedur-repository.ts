import type { ProsedurDenganRelasi } from "@/lib/rule-engine";
import type {
  DokumenDibawa,
  DokumenDihasilkan,
  InstansiRingkas,
  KanalLayanan,
  KondisiAktivasi,
  PeristiwaId,
  Sumber,
} from "@/lib/schemas";
import { SEMUA_PROSEDUR_MALANG } from "@/lib/db/malang-curated-data";
import { getSupabaseAdminClient } from "@/lib/db/supabase-client";

interface SupabaseInstansiRow {
  id: string;
  nama: string;
  alamat: string;
  jam_layanan: string;
  maps_url: string;
}

interface SupabaseDokumenRow {
  id: string;
  nama: string;
}

interface SupabaseSyaratRow {
  wajib: boolean;
  catatan: string | null;
  dokumen: SupabaseDokumenRow | SupabaseDokumenRow[] | null;
}

interface SupabaseHasilRow {
  dokumen: SupabaseDokumenRow | SupabaseDokumenRow[] | null;
}

interface SupabaseSumberRow {
  id: string;
  prosedur_id: string;
  url: string;
  judul: string;
  tanggal_verifikasi: string;
  kurator: string | null;
}

interface SupabaseProsedurRow {
  id: string;
  peristiwa_id: PeristiwaId;
  nama: string;
  instansi_id: string;
  kanal: KanalLayanan;
  estimasi_hari: number;
  biaya: string;
  tenggat_hari_dari_kejadian: number | null;
  kondisi_aktivasi: KondisiAktivasi;
  deskripsi: string;
  petunjuk_tidak_tahu: string | null;
  instansi: SupabaseInstansiRow | SupabaseInstansiRow[] | null;
  prosedur_syarat: SupabaseSyaratRow[] | null;
  prosedur_hasil: SupabaseHasilRow[] | null;
  sumber: SupabaseSumberRow[] | null;
}

function unwrapSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) {
    return null;
  }
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapSupabaseRowToProsedur(
  row: SupabaseProsedurRow
): ProsedurDenganRelasi | null {
  const instansiRow = unwrapSingle(row.instansi);
  if (!instansiRow) {
    return null;
  }

  const instansi: InstansiRingkas = {
    id: instansiRow.id,
    nama: instansiRow.nama,
    alamat: instansiRow.alamat,
    jam_layanan: instansiRow.jam_layanan,
    maps_url: instansiRow.maps_url,
  };

  const syaratDokumen: DokumenDibawa[] = (row.prosedur_syarat ?? [])
    .map((syarat): DokumenDibawa | null => {
      const dok = unwrapSingle(syarat.dokumen);
      if (!dok) {
        return null;
      }
      return {
        id: dok.id,
        nama: dok.nama,
        wajib: syarat.wajib,
        catatan: syarat.catatan,
      };
    })
    .filter((item): item is DokumenDibawa => item !== null);

  const hasilDokumen: DokumenDihasilkan[] = (row.prosedur_hasil ?? [])
    .map((hasil): DokumenDihasilkan | null => {
      const dok = unwrapSingle(hasil.dokumen);
      if (!dok) {
        return null;
      }
      return {
        id: dok.id,
        nama: dok.nama,
      };
    })
    .filter((item): item is DokumenDihasilkan => item !== null);

  const sumberList: Sumber[] = (row.sumber ?? []).map((s) => ({
    id: s.id,
    prosedur_id: s.prosedur_id,
    url: s.url,
    judul: s.judul,
    tanggal_verifikasi: s.tanggal_verifikasi,
    kurator: s.kurator,
  }));

  return {
    id: row.id,
    peristiwa_id: row.peristiwa_id,
    nama: row.nama,
    instansi_id: row.instansi_id,
    instansi,
    kanal: row.kanal,
    estimasi_hari: row.estimasi_hari,
    biaya: row.biaya,
    tenggat_hari_dari_kejadian: row.tenggat_hari_dari_kejadian,
    kondisi_aktivasi: row.kondisi_aktivasi,
    deskripsi: row.deskripsi,
    petunjuk_tidak_tahu: row.petunjuk_tidak_tahu,
    syarat_dokumen: syaratDokumen,
    hasil_dokumen: hasilDokumen,
    sumber: sumberList,
  };
}

/**
 * Mengambil daftar prosedur beserta relasi instansi, syarat dokumen,
 * hasil dokumen, dan sumber resmi berdasarkan `peristiwa`.
 * Otomatis menggunakan data terkurasi Kota Malang bila Supabase belum dikonfigurasi.
 */
export async function getProsedurByPeristiwa(
  peristiwa: PeristiwaId
): Promise<ProsedurDenganRelasi[]> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return SEMUA_PROSEDUR_MALANG.filter(
      (item) => item.peristiwa_id === peristiwa
    );
  }

  const { data, error } = await supabase
    .from("prosedur")
    .select(
      `
      id,
      peristiwa_id,
      nama,
      instansi_id,
      kanal,
      estimasi_hari,
      biaya,
      tenggat_hari_dari_kejadian,
      kondisi_aktivasi,
      deskripsi,
      petunjuk_tidak_tahu,
      instansi (
        id,
        nama,
        alamat,
        jam_layanan,
        maps_url
      ),
      prosedur_syarat (
        wajib,
        catatan,
        dokumen (
          id,
          nama
        )
      ),
      prosedur_hasil (
        dokumen (
          id,
          nama
        )
      ),
      sumber (
        id,
        prosedur_id,
        url,
        judul,
        tanggal_verifikasi,
        kurator
      )
    `
    )
    .eq("peristiwa_id", peristiwa);

  if (error) {
    throw new Error(`Gagal mengambil prosedur dari Supabase: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as SupabaseProsedurRow[];
  return rows
    .map(mapSupabaseRowToProsedur)
    .filter((item): item is ProsedurDenganRelasi => item !== null);
}
