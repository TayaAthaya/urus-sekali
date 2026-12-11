import type { BerkasSekaliJalan } from "@/lib/schemas";
import type { LangkahRingkasBerkasInput } from "@/lib/rule-engine/types";

interface GrupInstansi {
  nama: string;
  dokumenInternalIds: Set<string>;
  dokumenDibawa: Map<string, string>;
}

/**
 * Menggabungkan daftar dokumen yang perlu dibawa untuk langkah-langkah pada
 * instansi yang sama agar pengguna tidak bolak-balik.
 *
 * - Dikelompokkan per `instansi.id` mengikuti urutan kemunculan pertama.
 * - Dokumen dideduplikasi berdasarkan `dokumen.id`.
 * - Dokumen yang dihasilkan oleh langkah lain di instansi yang sama tidak
 *   dimasukkan sebagai berkas yang harus dibawa dari rumah.
 */
export function ringkasBerkasSekaliJalan(
  langkahList: readonly LangkahRingkasBerkasInput[]
): BerkasSekaliJalan[] {
  const grupByInstansiId = new Map<string, GrupInstansi>();

  for (const langkah of langkahList) {
    let grup = grupByInstansiId.get(langkah.instansi.id);
    if (!grup) {
      grup = {
        nama: langkah.instansi.nama,
        dokumenInternalIds: new Set<string>(),
        dokumenDibawa: new Map<string, string>(),
      };
      grupByInstansiId.set(langkah.instansi.id, grup);
    }

    for (const hasil of langkah.dokumen_dihasilkan ?? []) {
      grup.dokumenInternalIds.add(hasil.id);
    }
  }

  for (const langkah of langkahList) {
    const grup = grupByInstansiId.get(langkah.instansi.id);
    if (!grup) {
      continue;
    }

    for (const dokumen of langkah.dokumen_dibawa) {
      if (grup.dokumenInternalIds.has(dokumen.id)) {
        continue;
      }
      if (!grup.dokumenDibawa.has(dokumen.id)) {
        grup.dokumenDibawa.set(dokumen.id, dokumen.nama);
      }
    }
  }

  const ringkasan: BerkasSekaliJalan[] = [];
  for (const grup of grupByInstansiId.values()) {
    ringkasan.push({
      instansi_nama: grup.nama,
      dokumen_gabungan: Array.from(grup.dokumenDibawa.values()),
    });
  }

  return ringkasan;
}
