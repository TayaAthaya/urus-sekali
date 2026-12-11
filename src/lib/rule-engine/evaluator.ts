// src/lib/rule-engine/evaluator.ts
import {
  FaktaPengguna,
  KondisiAktivasi,
  PertanyaanKlarifikasi,
} from './types';

export interface HasilEvaluasi {
  aktif: boolean;
  kondisional: boolean;
}

/**
 * Mengevaluasi pohon kondisi aktivasi secara deterministik tanpa eval().
 * Jika fakta bernilai "tidak_tahu", aturan tetap dianggap aktif sebagai
 * langkah kondisional agar warga mendapat panduan cara mengeceknya.
 */
export function evaluasiKondisi(
  kondisi: KondisiAktivasi,
  fakta: FaktaPengguna
): HasilEvaluasi {
  if ('all' in kondisi) {
    if (kondisi.all.length === 0) return { aktif: true, kondisional: false };
    let adaKondisional = false;
    for (const sub of kondisi.all) {
      const res = evaluasiKondisi(sub, fakta);
      if (!res.aktif) return { aktif: false, kondisional: false };
      if (res.kondisional) adaKondisional = true;
    }
    return { aktif: true, kondisional: adaKondisional };
  }

  if ('any' in kondisi) {
    if (kondisi.any.length === 0) return { aktif: true, kondisional: false };
    let adaAktifPasti = false;
    let adaKondisional = false;
    for (const sub of kondisi.any) {
      const res = evaluasiKondisi(sub, fakta);
      if (res.aktif && !res.kondisional) adaAktifPasti = true;
      if (res.aktif && res.kondisional) adaKondisional = true;
    }
    if (adaAktifPasti) return { aktif: true, kondisional: false };
    if (adaKondisional) return { aktif: true, kondisional: true };
    return { aktif: false, kondisional: false };
  }

  // Evaluasi node daun (leaf rule)
  const nilaiUser = fakta[kondisi.field];

  // Penanganan khusus jawaban "tidak_tahu"
  if (nilaiUser === 'tidak_tahu') {
    return { aktif: true, kondisional: true };
  }

  // Jika fakta belum diisi dan bukan "tidak_tahu", aturan belum terpenuhi
  if (nilaiUser === undefined || nilaiUser === null || nilaiUser === '') {
    return { aktif: false, kondisional: false };
  }

  switch (kondisi.op) {
    case 'eq':
      return { aktif: nilaiUser === kondisi.value, kondisional: false };
    case 'neq':
      return { aktif: nilaiUser !== kondisi.value, kondisional: false };
    case 'in':
      if (!Array.isArray(kondisi.value)) {
        return { aktif: false, kondisional: false };
      }
      return {
        aktif: kondisi.value.includes(nilaiUser as string | number | boolean),
        kondisional: false,
      };
    default:
      return { aktif: false, kondisional: false };
  }
}

/**
 * Mengembalikan daftar fakta wajib yang belum dijawab oleh pengguna,
 * dibatasi maksimal 5 pertanyaan singkat untuk menjaga pengalaman intake tetap cepat.
 */
export function deteksiPertanyaanKlarifikasi(
  daftarPertanyaan: PertanyaanKlarifikasi[],
  fakta: FaktaPengguna,
  maksPertanyaan = 5
): PertanyaanKlarifikasi[] {
  const belumTerjawab = daftarPertanyaan.filter((item) => {
    const nilai = fakta[item.field];
    return nilai === undefined || nilai === null || nilai === '';
  });
  return belumTerjawab.slice(0, maksPertanyaan);
}
