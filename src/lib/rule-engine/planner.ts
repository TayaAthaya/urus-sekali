// src/lib/rule-engine/planner.ts
import {
  BerkasInstansi,
  DefinisiProsedur,
  DokumenItem,
  HasilPetaUrusan,
  InputRencana,
  LangkahTerurut,
} from './types';
import { evaluasiKondisi } from './evaluator';

export class SiklusDependensiError extends Error {
  constructor(prosedurIds: string[]) {
    super(
      `Terdeteksi ketergantungan melingkar (cycle) pada prosedur: ${prosedurIds.join(', ')}`
    );
    this.name = 'SiklusDependensiError';
  }
}

/**
 * Menambahkan sejumlah hari kalender ke string tanggal YYYY-MM-DD secara aman (UTC).
 */
export function tambahHariTanggal(tanggalIso: string, jumlahHari: number): string {
  const [tahun, bulan, hari] = tanggalIso.split('-').map(Number);
  const date = new Date(Date.UTC(tahun, bulan - 1, hari));
  date.setUTCDate(date.getUTCDate() + jumlahHari);
  return date.toISOString().slice(0, 10);
}

/**
 * Menyusun Peta Urusan lengkap secara deterministik menggunakan Kahn's Algorithm.
 */
export function susunPetaUrusan(
  semuaProsedur: DefinisiProsedur[],
  input: InputRencana
): HasilPetaUrusan {
  // 1. Filter prosedur sesuai peristiwa & kondisi aktivasi
  const kandidatAktif: Array<{
    prosedur: DefinisiProsedur;
    kondisional: boolean;
  }> = [];

  for (const proc of semuaProsedur) {
    if (proc.peristiwa_id !== input.peristiwa_id) continue;
    const status = evaluasiKondisi(proc.kondisi_aktivasi, input.fakta);
    if (status.aktif) {
      kandidatAktif.push({ prosedur: proc, kondisional: status.kondisional });
    }
  }

  const mapKandidat = new Map(
    kandidatAktif.map((item) => [item.prosedur.id, item])
  );
  const indexAsal = new Map(
    kandidatAktif.map((item, idx) => [item.prosedur.id, idx])
  );

  // 2. Petakan dokumen_id -> prosedur_id yang menghasilkan dokumen tersebut
  const penghasilDokumen = new Map<string, string>();
  for (const { prosedur } of kandidatAktif) {
    for (const dok of prosedur.hasil_dokumen) {
      penghasilDokumen.set(dok.id, prosedur.id);
    }
  }

  // 3. Bangun struktur graf berarah (Adjacency List & In-Degree)
  const inDegree = new Map<string, number>();
  const adjList = new Map<string, string[]>();
  const prasyaratMap = new Map<string, Set<string>>();

  for (const { prosedur } of kandidatAktif) {
    inDegree.set(prosedur.id, 0);
    adjList.set(prosedur.id, []);
    prasyaratMap.set(prosedur.id, new Set());
  }

  for (const { prosedur } of kandidatAktif) {
    for (const syarat of prosedur.syarat_dokumen) {
      const procPrasyarat = penghasilDokumen.get(syarat.id);
      if (!procPrasyarat) continue;

      if (procPrasyarat === prosedur.id) {
        throw new SiklusDependensiError([prosedur.id]);
      }

      const prasyaratSet = prasyaratMap.get(prosedur.id)!;
      if (!prasyaratSet.has(procPrasyarat)) {
        prasyaratSet.add(procPrasyarat);
        adjList.get(procPrasyarat)!.push(prosedur.id);
        inDegree.set(prosedur.id, (inDegree.get(prosedur.id) ?? 0) + 1);
      }
    }
  }

  // 4. Eksekusi Kahn's Algorithm dengan pelacakan tahap paralel (level DAG)
  const comparatorPrioritas = (aId: string, bId: string): number => {
    const a = mapKandidat.get(aId)!.prosedur;
    const b = mapKandidat.get(bId)!.prosedur;
    const tenggatA = a.tenggat_hari_dari_kejadian ?? Number.MAX_SAFE_INTEGER;
    const tenggatB = b.tenggat_hari_dari_kejadian ?? Number.MAX_SAFE_INTEGER;
    if (tenggatA !== tenggatB) return tenggatA - tenggatB;
    const wajibA = a.wajib === false ? 1 : 0;
    const wajibB = b.wajib === false ? 1 : 0;
    if (wajibA !== wajibB) return wajibA - wajibB;
    return (indexAsal.get(a.id) ?? 0) - (indexAsal.get(b.id) ?? 0);
  };

  let antreanTahap: string[] = [];
  for (const { prosedur } of kandidatAktif) {
    if ((inDegree.get(prosedur.id) ?? 0) === 0) {
      antreanTahap.push(prosedur.id);
    }
  }
  antreanTahap.sort(comparatorPrioritas);

  const hasilLangkah: LangkahTerurut[] = [];
  const levelMaxEstimasi = new Map<number, number>();
  let tahapSaatIni = 1;
  let urutanSaatIni = 1;

  while (antreanTahap.length > 0) {
    const antreanBerikutnya: string[] = [];

    for (const procId of antreanTahap) {
      const kandidat = mapKandidat.get(procId)!;
      const { prosedur, kondisional } = kandidat;

      const tenggatKalender =
        input.tanggal_kejadian && prosedur.tenggat_hari_dari_kejadian !== null
          ? tambahHariTanggal(
              input.tanggal_kejadian,
              prosedur.tenggat_hari_dari_kejadian
            )
          : null;

      hasilLangkah.push({
        prosedur,
        tahap_level: tahapSaatIni,
        urutan: urutanSaatIni,
        kondisional,
        status: kondisional ? 'kondisional' : 'belum',
        tenggat_kalender: tenggatKalender,
        prasyarat_prosedur_ids: Array.from(prasyaratMap.get(procId) ?? []),
      });

      const prevMax = levelMaxEstimasi.get(tahapSaatIni) ?? 0;
      levelMaxEstimasi.set(
        tahapSaatIni,
        Math.max(prevMax, prosedur.estimasi_hari)
      );

      urutanSaatIni += 1;

      for (const nextId of adjList.get(procId) ?? []) {
        const sisa = (inDegree.get(nextId) ?? 0) - 1;
        inDegree.set(nextId, sisa);
        if (sisa === 0) {
          antreanBerikutnya.push(nextId);
        }
      }
    }

    antreanBerikutnya.sort(comparatorPrioritas);
    antreanTahap = antreanBerikutnya;
    tahapSaatIni += 1;
  }

  // Deteksi siklus apabila masih ada simpul yang tidak terkunjungi
  if (hasilLangkah.length !== kandidatAktif.length) {
    const terkunjungi = new Set(hasilLangkah.map((l) => l.prosedur.id));
    const siklusIds = kandidatAktif
      .map((k) => k.prosedur.id)
      .filter((id) => !terkunjungi.has(id));
    throw new SiklusDependensiError(siklusIds);
  }

  // 5. Hitung ringkasan durasi kritis, tenggat terdekat, dan dokumen awal utama
  let estimasiHariTotal = 0;
  for (const hariTahap of levelMaxEstimasi.values()) {
    estimasiHariTotal += hariTahap;
  }

  const semuaTenggat = hasilLangkah
    .map((l) => l.tenggat_kalender)
    .filter((t): t is string => t !== null)
    .sort();
  const tenggatTerdekat = semuaTenggat.length > 0 ? semuaTenggat[0] : null;

  // Dokumen utama: dokumen syarat yang tidak diproduksi oleh prosedur lain dalam rencana ini
  const dokumenUtamaMap = new Map<string, DokumenItem>();
  for (const langkah of hasilLangkah) {
    for (const dok of langkah.prosedur.syarat_dokumen) {
      if (!penghasilDokumen.has(dok.id) && !dokumenUtamaMap.has(dok.id)) {
        dokumenUtamaMap.set(dok.id, dok);
      }
    }
  }

  // 6. Susun ringkasan "Berkas Sekali Jalan" per instansi
  const mapInstansi = new Map<string, BerkasInstansi>();
  const dokPerInstansi = new Map<string, Map<string, DokumenItem>>();

  for (const langkah of hasilLangkah) {
    const instId = langkah.prosedur.instansi_id;
    if (!mapInstansi.has(instId)) {
      mapInstansi.set(instId, {
        instansi_id: instId,
        instansi_nama: langkah.prosedur.instansi_nama,
        langkah_urutan: [],
        dokumen_unik: [],
      });
      dokPerInstansi.set(instId, new Map());
    }
    mapInstansi.get(instId)!.langkah_urutan.push(langkah.urutan);
    const dokMap = dokPerInstansi.get(instId)!;
    for (const dok of langkah.prosedur.syarat_dokumen) {
      if (!dokMap.has(dok.id)) {
        dokMap.set(dok.id, dok);
      }
    }
  }

  const berkasSekaliJalan: BerkasInstansi[] = Array.from(
    mapInstansi.values()
  ).map((inst) => ({
    ...inst,
    dokumen_unik: Array.from(dokPerInstansi.get(inst.instansi_id)!.values()),
  }));

  return {
    peristiwa_id: input.peristiwa_id,
    langkah: hasilLangkah,
    total_langkah: hasilLangkah.length,
    estimasi_hari_total: estimasiHariTotal,
    tenggat_terdekat: tenggatTerdekat,
    dokumen_utama: Array.from(dokumenUtamaMap.values()),
    berkas_sekali_jalan: berkasSekaliJalan,
  };
}
