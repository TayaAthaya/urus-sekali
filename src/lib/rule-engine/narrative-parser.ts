// src/lib/rule-engine/narrative-parser.ts
import { samarkanPII } from '../security/pii-masker';
import { InputRencana, PeristiwaId } from './types';

function formatIsoUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Mengekstrak peristiwa hidup, kecamatan Kota Malang, perkiraan tanggal kejadian,
 * dan fakta awal dari cerita warga secara deterministik setelah PII disamarkan.
 */
export function ekstrakFaktaDariNarasi(
  narasiMentah: string,
  referensiTanggalIso?: string
): {
  narasiTersamarkan: string;
  inputRencana: InputRencana;
  keyakinan: 'tinggi' | 'sedang';
} {
  const narasiTersamarkan = samarkanPII(narasiMentah);
  const teks = narasiTersamarkan.toLowerCase();

  // 1. Deteksi peristiwa hidup
  let peristiwaId: PeristiwaId = 'kematian';
  let keyakinan: 'tinggi' | 'sedang' = 'sedang';

  if (
    /(meninggal|wafat|almarhum|almarhumah|kematian|berpulang|tutup usia)/.test(
      teks
    )
  ) {
    peristiwaId = 'kematian';
    keyakinan = 'tinggi';
  } else if (/(lahir|melahirkan|bayi|persalinan|anak baru)/.test(teks)) {
    peristiwaId = 'kelahiran';
    keyakinan = 'tinggi';
  } else if (/(nikah|menikah|pernikahan|kawin|kua|akad|calon suami|calon istri)/.test(teks)) {
    peristiwaId = 'pernikahan';
    keyakinan = 'tinggi';
  } else if (/(pindah|domisili|skpwni|mutasi alamat|merantau|kos|kontrak)/.test(teks)) {
    peristiwaId = 'pindah';
    keyakinan = 'tinggi';
  }

  // 2. Deteksi kecamatan di Kota Malang
  let kecamatanMalang: string | undefined;
  const daftarKecamatan = [
    'Klojen',
    'Blimbing',
    'Kedungkandang',
    'Sukun',
    'Lowokwaru',
  ];
  for (const kec of daftarKecamatan) {
    if (teks.includes(kec.toLowerCase())) {
      kecamatanMalang = kec;
      break;
    }
  }

  // 3. Deteksi tanggal kejadian relatif atau YYYY-MM-DD
  let tanggalKejadian: string | undefined;
  const matchIso = teks.match(/\b(202\d-\d{2}-\d{2})\b/);
  const baseDate = referensiTanggalIso
    ? new Date(`${referensiTanggalIso}T00:00:00Z`)
    : new Date();

  if (matchIso) {
    tanggalKejadian = matchIso[1];
  } else if (/hari ini|tadi pagi|barusan/.test(teks)) {
    tanggalKejadian = formatIsoUtc(baseDate);
  } else if (/kemarin/.test(teks)) {
    const d = new Date(baseDate.getTime());
    d.setUTCDate(d.getUTCDate() - 1);
    tanggalKejadian = formatIsoUtc(d);
  } else if (/minggu lalu|pekan lalu/.test(teks)) {
    const d = new Date(baseDate.getTime());
    d.setUTCDate(d.getUTCDate() - 7);
    tanggalKejadian = formatIsoUtc(d);
  } else {
    const hariLaluMatch = teks.match(/(\d{1,2})\s*hari\s*(?:yang\s*)?lalu/);
    if (hariLaluMatch) {
      const selisih = Number(hariLaluMatch[1]);
      if (selisih >= 0 && selisih <= 365) {
        const d = new Date(baseDate.getTime());
        d.setUTCDate(d.getUTCDate() - selisih);
        tanggalKejadian = formatIsoUtc(d);
      }
    }
  }

  // 4. Ekstraksi fakta spesifik peristiwa
  const fakta: Record<string, string | number | boolean | null> = {};

  if (peristiwaId === 'kematian') {
    if (/(pns|asn|pensiunan|taspen|pegawai negeri)/.test(teks)) {
      fakta.status_kerja = 'pns';
    } else if (/(karyawan|buruh|swasta|bpjs ketenagakerjaan|bpjstk)/.test(teks)) {
      fakta.status_kerja = 'swasta';
    } else if (/(wiraswasta|pedagang|tidak bekerja|ibu rumah tangga)/.test(teks)) {
      fakta.status_kerja = 'mandiri';
    }

    if (/(rumah sakit|rs\b|rssa|rsud|puskesmas|klinik|dokter)/.test(teks)) {
      fakta.tempat_meninggal = 'faskes';
    } else if (/(di rumah|kediaman)/.test(teks)) {
      fakta.tempat_meninggal = 'rumah';
    }

    if (/(bpjs|kis|jkn)/.test(teks)) {
      if (/pbi|gratis pemerintah|kis/.test(teks)) {
        fakta.kepesertaan_bpjs = 'pbi';
      } else if (/mandiri/.test(teks)) {
        fakta.kepesertaan_bpjs = 'mandiri';
      } else if (/tidak punya bpjs|non bpjs|bukan peserta bpjs/.test(teks)) {
        fakta.kepesertaan_bpjs = 'tidak_ada';
      } else {
        fakta.kepesertaan_bpjs = 'mandiri';
      }
    }

    if (/rekening|tabungan|bank|ahli waris|waris/.test(teks)) {
      fakta.punya_rekening_bank = true;
    }
  }

  if (peristiwaId === 'kelahiran') {
    if (/bpjs|jkn|kis/.test(teks)) {
      if (/pbi|kis pemerintah/.test(teks)) {
        fakta.kepesertaan_bpjs_ortu = 'pbi';
      } else if (/tidak punya|belum punya bpjs/.test(teks)) {
        fakta.kepesertaan_bpjs_ortu = 'tidak_ada';
      } else {
        fakta.kepesertaan_bpjs_ortu = 'aktif';
      }
    }
    if (/nikah|buku nikah|akta perkawinan/.test(teks)) {
      fakta.punya_buku_nikah = !/belum punya buku nikah|nikah siri/.test(teks);
    }
  }

  if (peristiwaId === 'pernikahan') {
    if (/(kua|islam|muslim)/.test(teks)) {
      fakta.agama_catin = 'islam';
    } else if (/(kristen|katolik|hindu|buddha|konghucu|non islam|dukcapil)/.test(teks)) {
      fakta.agama_catin = 'non_islam';
    }
    if (/(luar kota|beda domisili|dari luar malang|numpang nikah)/.test(teks)) {
      fakta.beda_domisili = true;
    } else if (/sama-sama malang|satu kecamatan/.test(teks)) {
      fakta.beda_domisili = false;
    }
  }

  if (peristiwaId === 'pindah') {
    if (/(datang ke malang|pindah ke malang|masuk malang|dari luar kota)/.test(teks)) {
      fakta.arah_pindah = 'datang';
    } else if (/(keluar dari malang|pindah keluar|meninggalkan malang)/.test(teks)) {
      fakta.arah_pindah = 'keluar';
    } else if (/(antar kelurahan|antar kecamatan|masih di malang|dalam kota)/.test(teks)) {
      fakta.arah_pindah = 'dalam_kota';
    }
    if (/(bpjs|faskes)/.test(teks)) {
      fakta.punya_bpjs = true;
    }
  }

  return {
    narasiTersamarkan,
    inputRencana: {
      peristiwa_id: peristiwaId,
      tanggal_kejadian: tanggalKejadian,
      kecamatan_malang: kecamatanMalang,
      fakta,
    },
    keyakinan,
  };
}
