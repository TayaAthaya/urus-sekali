import type { Prosedur } from "@/lib/schemas";
import {
  SiklusGrafError,
  type HasilUrutanProsedur,
} from "@/lib/rule-engine/types";

function bandingkanProsedurDeterministik(a: Prosedur, b: Prosedur): number {
  const tenggatA = a.tenggat_hari_dari_kejadian ?? Number.POSITIVE_INFINITY;
  const tenggatB = b.tenggat_hari_dari_kejadian ?? Number.POSITIVE_INFINITY;
  if (tenggatA !== tenggatB) {
    return tenggatA - tenggatB;
  }
  return a.id.localeCompare(b.id);
}

function lacakJalurSiklus(
  sisaNode: Set<string>,
  adjacency: Map<string, Set<string>>
): string[] {
  const visited = new Set<string>();
  const inStack = new Set<string>();
  const stack: string[] = [];

  function dfs(nodeId: string): string[] | null {
    visited.add(nodeId);
    inStack.add(nodeId);
    stack.push(nodeId);

    const neighbors = Array.from(adjacency.get(nodeId) ?? []).sort();
    for (const nextId of neighbors) {
      if (!sisaNode.has(nextId)) {
        continue;
      }
      if (inStack.has(nextId)) {
        const startIdx = stack.indexOf(nextId);
        return [...stack.slice(startIdx), nextId];
      }
      if (!visited.has(nextId)) {
        const found = dfs(nextId);
        if (found) {
          return found;
        }
      }
    }

    stack.pop();
    inStack.delete(nodeId);
    return null;
  }

  for (const nodeId of Array.from(sisaNode).sort()) {
    if (!visited.has(nodeId)) {
      const cycle = dfs(nodeId);
      if (cycle) {
        return cycle;
      }
    }
  }

  return Array.from(sisaNode).sort();
}

/**
 * Menyusun Directed Acyclic Graph (DAG) dari ketergantungan dokumen
 * (`prosedur_hasil` -> `prosedur_syarat`), lalu mengurutkannya menggunakan
 * algoritma Kahn per level (BFS berlapis).
 *
 * - Menandai langkah-langkah pada level graf yang sama dengan `bisa_paralel: true`.
 * - Melempar `SiklusGrafError` dengan pesan kurasi eksplisit bila ditemukan siklus.
 */
export function urutkanProsedurKahn<T extends Prosedur>(
  prosedurList: readonly T[]
): HasilUrutanProsedur<T>[] {
  if (prosedurList.length === 0) {
    return [];
  }

  const prosedurById = new Map<string, T>();
  for (const prosedur of prosedurList) {
    if (prosedurById.has(prosedur.id)) {
      throw new Error(
        `Error kurasi data: ditemukan prosedur_id duplikat "${prosedur.id}" pada input graf.`
      );
    }
    prosedurById.set(prosedur.id, prosedur);
  }

  // Indeks: dokumen_id -> daftar prosedur_id penghasil
  const penghasilDokumen = new Map<string, string[]>();
  for (const prosedur of prosedurList) {
    for (const doc of prosedur.hasil_dokumen ?? []) {
      const list = penghasilDokumen.get(doc.id) ?? [];
      list.push(prosedur.id);
      penghasilDokumen.set(doc.id, list);
    }
  }

  const adjacency = new Map<string, Set<string>>();
  const prasyaratProsedur = new Map<string, Set<string>>();
  const prasyaratDokumenNama = new Map<string, Set<string>>();
  const inDegree = new Map<string, number>();

  for (const prosedur of prosedurList) {
    adjacency.set(prosedur.id, new Set());
    prasyaratProsedur.set(prosedur.id, new Set());
    prasyaratDokumenNama.set(prosedur.id, new Set());
    inDegree.set(prosedur.id, 0);
  }

  // Bangun edge berarah: penghasil (A) -> pengguna syarat (B)
  for (const prosedurB of prosedurList) {
    for (const syarat of prosedurB.syarat_dokumen ?? []) {
      const paraPenghasil = penghasilDokumen.get(syarat.id);
      if (!paraPenghasil) {
        continue;
      }

      for (const prosedurAId of paraPenghasil) {
        if (prosedurAId === prosedurB.id) {
          throw new SiklusGrafError(
            [prosedurB.id],
            [prosedurB.id, prosedurB.id],
            `Error kurasi data: prosedur "${prosedurB.id}" mensyaratkan dokumen "${syarat.nama}" yang dihasilkannya sendiri (self-loop).`
          );
        }

        const tetanggaA = adjacency.get(prosedurAId);
        if (tetanggaA && !tetanggaA.has(prosedurB.id)) {
          tetanggaA.add(prosedurB.id);
          inDegree.set(prosedurB.id, (inDegree.get(prosedurB.id) ?? 0) + 1);
        }

        prasyaratProsedur.get(prosedurB.id)?.add(prosedurAId);
        prasyaratDokumenNama.get(prosedurB.id)?.add(syarat.nama);
      }
    }
  }

  // Inisialisasi level 1: seluruh prosedur dengan inDegree === 0
  let levelSaatIni: T[] = prosedurList
    .filter((p) => (inDegree.get(p.id) ?? 0) === 0)
    .sort(bandingkanProsedurDeterministik);

  const hasil: HasilUrutanProsedur<T>[] = [];
  const sudahDiproses = new Set<string>();
  let tahapUrutan = 1;

  while (levelSaatIni.length > 0) {
    const bisaParalel = levelSaatIni.length > 1;
    const kandidatLevelBerikut: T[] = [];

    for (const prosedur of levelSaatIni) {
      sudahDiproses.add(prosedur.id);
      const tergantungPada = Array.from(
        prasyaratProsedur.get(prosedur.id) ?? []
      ).sort();
      const dokumenPrasyarat = Array.from(
        prasyaratDokumenNama.get(prosedur.id) ?? []
      );

      const alasanUrutan =
        dokumenPrasyarat.length === 0
          ? "Langkah awal karena seluruh dokumen syarat sudah dapat disiapkan langsung oleh warga."
          : `Membutuhkan dokumen keluaran dari tahap sebelumnya: ${dokumenPrasyarat.join(", ")}.`;

      hasil.push({
        prosedur,
        tahap_urutan: tahapUrutan,
        bisa_paralel: bisaParalel,
        tergantung_pada: tergantungPada,
        dokumen_prasyarat: dokumenPrasyarat,
        alasan_urutan: alasanUrutan,
      });

      for (const nextId of adjacency.get(prosedur.id) ?? []) {
        const sisaDegree = (inDegree.get(nextId) ?? 0) - 1;
        inDegree.set(nextId, sisaDegree);
        if (sisaDegree === 0) {
          const nextProsedur = prosedurById.get(nextId);
          if (nextProsedur) {
            kandidatLevelBerikut.push(nextProsedur);
          }
        }
      }
    }

    kandidatLevelBerikut.sort(bandingkanProsedurDeterministik);
    levelSaatIni = kandidatLevelBerikut;
    tahapUrutan += 1;
  }

  // Deteksi siklus: jika masih ada node yang belum terproses
  if (sudahDiproses.size < prosedurList.length) {
    const sisaNode = new Set<string>(
      prosedurList
        .map((p) => p.id)
        .filter((id) => !sudahDiproses.has(id))
    );
    const jalurSiklus = lacakJalurSiklus(sisaNode, adjacency);
    throw new SiklusGrafError(Array.from(sisaNode).sort(), jalurSiklus);
  }

  return hasil;
}
