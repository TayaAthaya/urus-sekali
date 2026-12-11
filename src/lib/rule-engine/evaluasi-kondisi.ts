import type {
  Fakta,
  FaktaField,
  KondisiAktivasi,
  KondisiLeaf,
  Prosedur,
} from "@/lib/schemas";
import type {
  HasilEvaluasiKondisi,
  ProsedurAktif,
  StatusEvaluasiKondisi,
} from "@/lib/rule-engine/types";

interface EvaluasiInternal {
  status: StatusEvaluasiKondisi;
  fieldTidakTahu: Set<FaktaField>;
}

function isKondisiAll(
  kondisi: KondisiAktivasi
): kondisi is { all: KondisiAktivasi[] } {
  return "all" in kondisi;
}

function isKondisiAny(
  kondisi: KondisiAktivasi
): kondisi is { any: KondisiAktivasi[] } {
  return "any" in kondisi;
}

function evaluasiLeaf(fakta: Fakta, leaf: KondisiLeaf): EvaluasiInternal {
  const nilaiFakta = fakta[leaf.field];

  if (nilaiFakta === "tidak_tahu") {
    const cocokSecaraEksplisit =
      (leaf.operator === "eq" && leaf.value === "tidak_tahu") ||
      (leaf.operator === "in" &&
        Array.isArray(leaf.value) &&
        leaf.value.includes("tidak_tahu"));

    if (cocokSecaraEksplisit) {
      return { status: "aktif", fieldTidakTahu: new Set() };
    }

    return {
      status: "kondisional",
      fieldTidakTahu: new Set<FaktaField>([leaf.field]),
    };
  }

  if (nilaiFakta === null || nilaiFakta === undefined) {
    return { status: "tidak_aktif", fieldTidakTahu: new Set() };
  }

  let terpenuhi = false;
  switch (leaf.operator) {
    case "eq":
      terpenuhi = typeof leaf.value === "string" && nilaiFakta === leaf.value;
      break;
    case "neq":
      terpenuhi = typeof leaf.value === "string" && nilaiFakta !== leaf.value;
      break;
    case "in":
      terpenuhi = Array.isArray(leaf.value) && leaf.value.includes(nilaiFakta);
      break;
  }

  return {
    status: terpenuhi ? "aktif" : "tidak_aktif",
    fieldTidakTahu: new Set(),
  };
}

function evaluasiNode(
  fakta: Fakta,
  kondisi: KondisiAktivasi
): EvaluasiInternal {
  if (isKondisiAll(kondisi)) {
    if (kondisi.all.length === 0) {
      return { status: "aktif", fieldTidakTahu: new Set() };
    }

    const gabunganTidakTahu = new Set<FaktaField>();
    let adaKondisional = false;

    for (const subKondisi of kondisi.all) {
      const hasil = evaluasiNode(fakta, subKondisi);
      if (hasil.status === "tidak_aktif") {
        return { status: "tidak_aktif", fieldTidakTahu: new Set() };
      }
      if (hasil.status === "kondisional") {
        adaKondisional = true;
        for (const field of hasil.fieldTidakTahu) {
          gabunganTidakTahu.add(field);
        }
      }
    }

    return {
      status: adaKondisional ? "kondisional" : "aktif",
      fieldTidakTahu: adaKondisional ? gabunganTidakTahu : new Set(),
    };
  }

  if (isKondisiAny(kondisi)) {
    if (kondisi.any.length === 0) {
      return { status: "tidak_aktif", fieldTidakTahu: new Set() };
    }

    const gabunganTidakTahu = new Set<FaktaField>();
    let adaKondisional = false;

    for (const subKondisi of kondisi.any) {
      const hasil = evaluasiNode(fakta, subKondisi);
      if (hasil.status === "aktif") {
        return { status: "aktif", fieldTidakTahu: new Set() };
      }
      if (hasil.status === "kondisional") {
        adaKondisional = true;
        for (const field of hasil.fieldTidakTahu) {
          gabunganTidakTahu.add(field);
        }
      }
    }

    return {
      status: adaKondisional ? "kondisional" : "tidak_aktif",
      fieldTidakTahu: adaKondisional ? gabunganTidakTahu : new Set(),
    };
  }

  return evaluasiLeaf(fakta, kondisi);
}

/**
 * Mengevaluasi JSON Rule DSL (`all`, `any`, `eq`, `neq`, `in`) secara deterministik
 * tanpa `eval()`. Jawaban `"tidak_tahu"` menghasilkan status `"kondisional"`
 * agar prosedur tetap ditampilkan beserta petunjuk cara mengeceknya.
 */
export function evaluasiKondisi(
  fakta: Fakta,
  kondisiAktivasi: KondisiAktivasi
): HasilEvaluasiKondisi {
  const hasil = evaluasiNode(fakta, kondisiAktivasi);
  const berlaku = hasil.status !== "tidak_aktif";
  const bersifatKondisional = hasil.status === "kondisional";

  return {
    berlaku,
    status: hasil.status,
    bersifat_kondisional: bersifatKondisional,
    field_tidak_tahu: Array.from(hasil.fieldTidakTahu),
  };
}

/**
 * Memfilter daftar prosedur yang berlaku berdasarkan fakta pengguna,
 * mempertahankan flag kondisional serta instruksi verifikasi (`petunjuk_tidak_tahu`).
 */
export function filterProsedurAktif<T extends Prosedur>(
  fakta: Fakta,
  prosedurList: readonly T[]
): ProsedurAktif<T>[] {
  const hasil: ProsedurAktif<T>[] = [];

  for (const prosedur of prosedurList) {
    const evaluasi = evaluasiKondisi(fakta, prosedur.kondisi_aktivasi);
    if (!evaluasi.berlaku) {
      continue;
    }

    hasil.push({
      prosedur,
      evaluasi,
      bersifat_kondisional: evaluasi.bersifat_kondisional,
      petunjuk_tidak_tahu: evaluasi.bersifat_kondisional
        ? (prosedur.petunjuk_tidak_tahu ?? null)
        : null,
    });
  }

  return hasil;
}
