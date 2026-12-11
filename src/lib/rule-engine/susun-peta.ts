import {
  FaktaSchema,
  PetaUrusanSchema,
  type Fakta,
  type LangkahPeta,
  type PetaUrusan,
} from "@/lib/schemas";
import { filterProsedurAktif } from "@/lib/rule-engine/evaluasi-kondisi";
import { hitungTenggat } from "@/lib/rule-engine/hitung-tenggat";
import { urutkanProsedurKahn } from "@/lib/rule-engine/kahn-sort";
import { ringkasBerkasSekaliJalan } from "@/lib/rule-engine/ringkas-berkas";
import type { ProsedurDenganRelasi } from "@/lib/rule-engine/types";

/**
 * Orkestrator murni yang menyusun Peta Urusan lengkap tervalidasi `PetaUrusanSchema`
 * dengan menggabungkan:
 * 1. `filterProsedurAktif` (evaluasi kondisi + deteksi langkah kondisional `"tidak_tahu"`)
 * 2. `urutkanProsedurKahn` (DAG ketergantungan dokumen + deteksi paralelisme & siklus)
 * 3. `hitungTenggat` (perhitungan tenggat kalender pasti & tenggat terdekat)
 * 4. `ringkasBerkasSekaliJalan` (penggabungan dokumen per instansi)
 */
export function susunPetaUrusan(
  fakta: Fakta,
  prosedurList: readonly ProsedurDenganRelasi[],
  tanggalReferensi?: string
): PetaUrusan {
  const faktaValid = FaktaSchema.parse(fakta);

  const prosedurAktifList = filterProsedurAktif(faktaValid, prosedurList);
  const infoKondisionalById = new Map(
    prosedurAktifList.map((item) => [
      item.prosedur.id,
      {
        bersifat_kondisional: item.bersifat_kondisional,
        petunjuk_tidak_tahu: item.petunjuk_tidak_tahu,
      },
    ])
  );

  const urutanKahn = urutkanProsedurKahn(
    prosedurAktifList.map((item) => item.prosedur)
  );

  const instansiUnik = new Set<string>();
  let tenggatTerdekat: string | null = null;

  const langkah: LangkahPeta[] = urutanKahn.map((item) => {
    const { prosedur } = item;
    const infoKondisional = infoKondisionalById.get(prosedur.id);
    const bersifatKondisional = infoKondisional?.bersifat_kondisional ?? false;
    const petunjukTidakTahu = infoKondisional?.petunjuk_tidak_tahu ?? null;

    const sumberUtama = prosedur.sumber[0];
    if (!sumberUtama) {
      throw new Error(
        `Error kurasi data: prosedur "${prosedur.id}" belum memiliki sumber resmi terverifikasi.`
      );
    }

    const hasilTenggat = hitungTenggat(
      faktaValid.tanggal_kejadian,
      prosedur.tenggat_hari_dari_kejadian,
      tanggalReferensi
    );
    const tenggatTanggal = hasilTenggat?.tanggal_tenggat ?? null;

    if (
      tenggatTanggal !== null &&
      (tenggatTerdekat === null || tenggatTanggal < tenggatTerdekat)
    ) {
      tenggatTerdekat = tenggatTanggal;
    }

    instansiUnik.add(prosedur.instansi.id);

    const alasanUrutan =
      bersifatKondisional && petunjukTidakTahu
        ? `${item.alasan_urutan} [Kondisional — cara cek: ${petunjukTidakTahu}]`
        : item.alasan_urutan;

    return {
      prosedur_id: prosedur.id,
      nama: prosedur.nama,
      instansi: {
        id: prosedur.instansi.id,
        nama: prosedur.instansi.nama,
        alamat: prosedur.instansi.alamat,
        jam_layanan: prosedur.instansi.jam_layanan,
        maps_url: prosedur.instansi.maps_url,
      },
      kanal: prosedur.kanal,
      tahap_urutan: item.tahap_urutan,
      bisa_paralel: item.bisa_paralel,
      bersifat_kondisional: bersifatKondisional,
      alasan_urutan: alasanUrutan,
      dokumen_dibawa: prosedur.syarat_dokumen,
      dokumen_dihasilkan: prosedur.hasil_dokumen,
      estimasi_hari: prosedur.estimasi_hari,
      biaya: prosedur.biaya,
      tenggat_tanggal: tenggatTanggal,
      sumber: {
        judul: sumberUtama.judul,
        url: sumberUtama.url,
        tanggal_verifikasi: sumberUtama.tanggal_verifikasi,
      },
      selesai: false,
    };
  });

  const berkasSekaliJalan = ringkasBerkasSekaliJalan(langkah);

  return PetaUrusanSchema.parse({
    ringkasan: {
      total_urusan: langkah.length,
      total_instansi: instansiUnik.size,
      tenggat_terdekat: tenggatTerdekat,
      berkas_sekali_jalan: berkasSekaliJalan,
    },
    langkah,
  });
}
