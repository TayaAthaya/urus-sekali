import { describe, expect, it } from "vitest";
import { PetaUrusanSchema, type Fakta, type Prosedur } from "@/lib/schemas";
import {
  deteksiFaktaKurang,
  evaluasiKondisi,
  filterProsedurAktif,
  hitungTenggat,
  ringkasBerkasSekaliJalan,
  SiklusGrafError,
  susunPetaUrusan,
  urutkanProsedurKahn,
} from "@/lib/rule-engine";
import {
  PROSEDUR_KELAHIRAN_MALANG,
  PROSEDUR_KEMATIAN_MALANG,
  PROSEDUR_PERNIKAHAN_MALANG,
  PROSEDUR_PINDAH_MALANG,
  SEMUA_PROSEDUR_MALANG,
} from "@/tests/unit/fixtures-malang";

function buatFaktaDasar(override: Partial<Fakta> = {}): Fakta {
  return {
    peristiwa: "kematian",
    tanggal_kejadian: "2026-12-05",
    kecamatan_malang: "Lowokwaru",
    hubungan_pelapor: "anak",
    status_pegawai: null,
    peserta_bpjs_kesehatan: null,
    peserta_bpjs_ketenagakerjaan: null,
    jenis_pernikahan: null,
    jenis_pindah: null,
    ...override,
  };
}

describe("Rule Engine UrusSekali — Skenario Demo Final", () => {
  it('menyusun Peta Urusan lengkap untuk "ayah meninggal minggu lalu, pensiunan guru, domisili Lowokwaru"', () => {
    const tanggalReferensi = "2026-12-12";
    const faktaDemo: Fakta = buatFaktaDasar({
      peristiwa: "kematian",
      tanggal_kejadian: "2026-12-05", // 7 hari sebelum 2026-12-12
      kecamatan_malang: "Lowokwaru",
      hubungan_pelapor: "anak",
      status_pegawai: "pensiunan_pns", // pensiunan guru PNS -> PT TASPEN
      peserta_bpjs_kesehatan: "ya",
      peserta_bpjs_ketenagakerjaan: "tidak",
    });

    // Tidak ada fakta wajib yang masih kosong
    expect(deteksiFaktaKurang("kematian", faktaDemo)).toHaveLength(0);

    // Susun Peta Urusan end-to-end
    const peta = susunPetaUrusan(
      faktaDemo,
      SEMUA_PROSEDUR_MALANG,
      tanggalReferensi
    );

    // Validasi ketat terhadap PetaUrusanSchema
    expect(() => PetaUrusanSchema.parse(peta)).not.toThrow();

    // 5 prosedur aktif: Akta Kematian, KK Baru, Nonaktif BPJS Kes, Klaim TASPEN, Ahli Waris
    // BPJS Ketenagakerjaan tidak aktif karena peserta_bpjs_ketenagakerjaan = "tidak"
    const ids = peta.langkah.map((l) => l.prosedur_id);
    expect(ids).toEqual([
      "proc-kematian-akta",
      "proc-kematian-kk-baru",
      "proc-kematian-nonaktif-bpjs-kes",
      "proc-kematian-klaim-taspen",
      "proc-kematian-ahli-waris-rekening",
    ]);
    expect(ids).not.toContain("proc-kematian-klaim-bpjs-tk");

    // Verifikasi level DAG & paralelisme
    const byId = new Map(peta.langkah.map((l) => [l.prosedur_id, l]));
    expect(byId.get("proc-kematian-akta")?.tahap_urutan).toBe(1);
    expect(byId.get("proc-kematian-akta")?.bisa_paralel).toBe(false);

    expect(byId.get("proc-kematian-kk-baru")?.tahap_urutan).toBe(2);
    expect(byId.get("proc-kematian-kk-baru")?.bisa_paralel).toBe(true);
    expect(byId.get("proc-kematian-nonaktif-bpjs-kes")?.tahap_urutan).toBe(2);
    expect(byId.get("proc-kematian-nonaktif-bpjs-kes")?.bisa_paralel).toBe(
      true
    );

    expect(byId.get("proc-kematian-klaim-taspen")?.tahap_urutan).toBe(3);
    expect(byId.get("proc-kematian-klaim-taspen")?.bisa_paralel).toBe(true);
    expect(byId.get("proc-kematian-ahli-waris-rekening")?.tahap_urutan).toBe(3);
    expect(byId.get("proc-kematian-ahli-waris-rekening")?.bisa_paralel).toBe(
      true
    );

    // Semua langkah pasti (bukan kondisional)
    expect(peta.langkah.every((l) => !l.bersifat_kondisional)).toBe(true);

    // Verifikasi tenggat pasti: 2026-12-05 + 30 hari = 2027-01-04
    expect(peta.ringkasan.tenggat_terdekat).toBe("2027-01-04");
    expect(byId.get("proc-kematian-akta")?.tenggat_tanggal).toBe("2027-01-04");
    expect(byId.get("proc-kematian-klaim-taspen")?.tenggat_tanggal).toBe(
      "2027-12-05"
    );
    expect(
      byId.get("proc-kematian-ahli-waris-rekening")?.tenggat_tanggal
    ).toBeNull();

    // Ringkasan total urusan & instansi unik (Dukcapil, BPJS Kes, TASPEN, Kelurahan = 4 instansi)
    expect(peta.ringkasan.total_urusan).toBe(5);
    expect(peta.ringkasan.total_instansi).toBe(4);

    // Berkas sekali jalan: Dukcapil menggabungkan Akta Kematian + KK Baru tanpa duplikat
    // dan tidak mencantumkan Kutipan Akta Kematian (karena diterbitkan di Dukcapil sendiri)
    const berkasDukcapil = peta.ringkasan.berkas_sekali_jalan.find((b) =>
      b.instansi_nama.includes("Dispendukcapil")
    );
    expect(berkasDukcapil).toBeDefined();
    expect(berkasDukcapil?.dokumen_gabungan).toEqual([
      "Surat Keterangan Kematian dari RS/Dokter atau Kelurahan",
      "Kartu Keluarga (KK) Asli",
      "KTP-el Asli Almarhum/Almarhumah",
      "KTP-el Pelapor dan 2 Orang Saksi",
    ]);
  });
});

describe("Rule Engine — Cabang Kondisional 4 Peristiwa Hidup Kota Malang", () => {
  it("Kematian: karyawan swasta peserta BPJS TK mengaktifkan BPJS TK dan tidak mengaktifkan TASPEN", () => {
    const fakta = buatFaktaDasar({
      peristiwa: "kematian",
      status_pegawai: "swasta",
      peserta_bpjs_kesehatan: "tidak",
      peserta_bpjs_ketenagakerjaan: "ya",
    });

    const aktif = filterProsedurAktif(fakta, PROSEDUR_KEMATIAN_MALANG).map(
      (p) => p.prosedur.id
    );
    expect(aktif).toContain("proc-kematian-klaim-bpjs-tk");
    expect(aktif).not.toContain("proc-kematian-klaim-taspen");
    expect(aktif).not.toContain("proc-kematian-nonaktif-bpjs-kes");
  });

  it("Kelahiran: mengaktifkan pendaftaran BPJS bayi hanya jika orang tua peserta BPJS Kesehatan", () => {
    const faktaDenganBpjs = buatFaktaDasar({
      peristiwa: "kelahiran",
      peserta_bpjs_kesehatan: "ya",
    });
    const petaDenganBpjs = susunPetaUrusan(
      faktaDenganBpjs,
      PROSEDUR_KELAHIRAN_MALANG,
      "2026-12-12"
    );
    expect(petaDenganBpjs.langkah.map((l) => l.prosedur_id)).toEqual([
      "proc-kelahiran-akta",
      "proc-kelahiran-kk-baru",
      "proc-kelahiran-kia",
      "proc-kelahiran-bpjs-bayi",
    ]);
    // Tenggat terdekat untuk kelahiran dengan BPJS adalah 28 hari (2026-12-05 + 28 = 2027-01-02)
    expect(petaDenganBpjs.ringkasan.tenggat_terdekat).toBe("2027-01-02");

    const faktaTanpaBpjs = buatFaktaDasar({
      peristiwa: "kelahiran",
      peserta_bpjs_kesehatan: "tidak",
    });
    const petaTanpaBpjs = susunPetaUrusan(
      faktaTanpaBpjs,
      PROSEDUR_KELAHIRAN_MALANG,
      "2026-12-12"
    );
    expect(petaTanpaBpjs.langkah.map((l) => l.prosedur_id)).not.toContain(
      "proc-kelahiran-bpjs-bayi"
    );
  });

  it("Pernikahan: memisahkan cabang Islam (KUA) dan Non-Islam (Dispendukcapil)", () => {
    const faktaIslam = buatFaktaDasar({
      peristiwa: "pernikahan",
      jenis_pernikahan: "islam_kua",
    });
    const petaIslam = susunPetaUrusan(
      faktaIslam,
      PROSEDUR_PERNIKAHAN_MALANG,
      "2026-12-12"
    );
    expect(petaIslam.langkah.map((l) => l.prosedur_id)).toEqual([
      "proc-nikah-kua",
      "proc-nikah-kk-ktp",
    ]);

    const faktaNonIslam = buatFaktaDasar({
      peristiwa: "pernikahan",
      jenis_pernikahan: "non_islam_dukcapil",
    });
    const petaNonIslam = susunPetaUrusan(
      faktaNonIslam,
      PROSEDUR_PERNIKAHAN_MALANG,
      "2026-12-12"
    );
    expect(petaNonIslam.langkah.map((l) => l.prosedur_id)).toEqual([
      "proc-nikah-dukcapil",
      "proc-nikah-kk-ktp",
    ]);
  });

  it("Pindah Domisili: antar_kota memicu SKPWNI di tahap 1, sedangkan dalam_kecamatan langsung KK/KTP di tahap 1", () => {
    const faktaAntarKota = buatFaktaDasar({
      peristiwa: "pindah_domisili",
      jenis_pindah: "antar_kota",
      peserta_bpjs_kesehatan: "ya",
    });
    const petaAntarKota = susunPetaUrusan(
      faktaAntarKota,
      PROSEDUR_PINDAH_MALANG,
      "2026-12-12"
    );
    expect(petaAntarKota.langkah.map((l) => l.prosedur_id)).toEqual([
      "proc-pindah-skpwni",
      "proc-pindah-kk-ktp",
      "proc-pindah-faskes-bpjs",
    ]);
    expect(petaAntarKota.langkah[0]?.tahap_urutan).toBe(1);
    expect(petaAntarKota.langkah[1]?.tahap_urutan).toBe(2);
    expect(petaAntarKota.langkah[2]?.tahap_urutan).toBe(3);

    const faktaDalamKecamatan = buatFaktaDasar({
      peristiwa: "pindah_domisili",
      jenis_pindah: "dalam_kecamatan",
      peserta_bpjs_kesehatan: "tidak",
    });
    const petaDalam = susunPetaUrusan(
      faktaDalamKecamatan,
      PROSEDUR_PINDAH_MALANG,
      "2026-12-12"
    );
    expect(petaDalam.langkah.map((l) => l.prosedur_id)).toEqual([
      "proc-pindah-kk-ktp",
    ]);
    expect(petaDalam.langkah[0]?.tahap_urutan).toBe(1);
  });
});

describe('Rule Engine — Deteksi Fakta Kurang & Penanganan "tidak_tahu"', () => {
  it("deteksiFaktaKurang menghasilkan maksimal 5 pertanyaan untuk fakta wajib yang belum terisi", () => {
    const pertanyaanKematian = deteksiFaktaKurang("kematian", {
      peristiwa: "kematian",
    });
    expect(pertanyaanKematian.length).toBeLessThanOrEqual(5);
    expect(pertanyaanKematian.map((q) => q.field)).toEqual([
      "tanggal_kejadian",
      "kecamatan_malang",
      "status_pegawai",
      "peserta_bpjs_kesehatan",
      "peserta_bpjs_ketenagakerjaan",
    ]);

    const pertanyaanBpjs = pertanyaanKematian.find(
      (q) => q.field === "peserta_bpjs_kesehatan"
    );
    expect(pertanyaanBpjs?.opsi.map((o) => o.value)).toEqual([
      "ya",
      "tidak",
      "tidak_tahu",
    ]);
  });

  it('jawaban "tidak_tahu" tidak ditanyakan ulang dan memunculkan langkah sebagai kondisional beserta cara ceknya', () => {
    const faktaTidakTahu = buatFaktaDasar({
      peristiwa: "kematian",
      status_pegawai: "tidak_tahu",
      peserta_bpjs_kesehatan: "tidak_tahu",
      peserta_bpjs_ketenagakerjaan: "tidak_tahu",
    });

    // Field "tidak_tahu" sudah dianggap terjawab
    expect(deteksiFaktaKurang("kematian", faktaTidakTahu)).toHaveLength(0);

    // Evaluasi kondisi TASPEN menghasilkan status "kondisional"
    const evalTaspen = evaluasiKondisi(faktaTidakTahu, {
      all: [
        { field: "peristiwa", operator: "eq", value: "kematian" },
        {
          field: "status_pegawai",
          operator: "in",
          value: ["pns_aktif", "pensiunan_pns"],
        },
      ],
    });
    expect(evalTaspen.berlaku).toBe(true);
    expect(evalTaspen.status).toBe("kondisional");
    expect(evalTaspen.bersifat_kondisional).toBe(true);
    expect(evalTaspen.field_tidak_tahu).toEqual(["status_pegawai"]);

    // Pada susunPetaUrusan, langkah TASPEN, BPJS Kes, dan BPJS TK tetap muncul sebagai kondisional + petunjuk cek
    const peta = susunPetaUrusan(
      faktaTidakTahu,
      PROSEDUR_KEMATIAN_MALANG,
      "2026-12-12"
    );
    const byId = new Map(peta.langkah.map((l) => [l.prosedur_id, l]));

    const taspen = byId.get("proc-kematian-klaim-taspen");
    expect(taspen?.bersifat_kondisional).toBe(true);
    expect(taspen?.alasan_urutan).toContain("1500919");

    const bpjsKes = byId.get("proc-kematian-nonaktif-bpjs-kes");
    expect(bpjsKes?.bersifat_kondisional).toBe(true);
    expect(bpjsKes?.alasan_urutan).toContain("165");

    const bpjsTk = byId.get("proc-kematian-klaim-bpjs-tk");
    expect(bpjsTk?.bersifat_kondisional).toBe(true);
    expect(bpjsTk?.alasan_urutan).toContain("175");

    // Langkah wajib (Akta Kematian) tetap non-kondisional
    expect(byId.get("proc-kematian-akta")?.bersifat_kondisional).toBe(false);
  });

  it('jika peristiwa tidak cocok, field "tidak_tahu" tidak boleh mengaktifkan prosedur peristiwa lain', () => {
    const faktaKelahiran = buatFaktaDasar({
      peristiwa: "kelahiran",
      status_pegawai: "tidak_tahu",
    });

    const hasil = evaluasiKondisi(faktaKelahiran, {
      all: [
        { field: "peristiwa", operator: "eq", value: "kematian" },
        {
          field: "status_pegawai",
          operator: "in",
          value: ["pns_aktif", "pensiunan_pns"],
        },
      ],
    });
    expect(hasil.berlaku).toBe(false);
    expect(hasil.status).toBe("tidak_aktif");
  });
});

describe("Rule Engine — Algoritma Kahn, Deteksi Siklus & Paralelisme", () => {
  function buatProsedurMinimal(
    id: string,
    syaratIds: string[],
    hasilIds: string[],
    tenggat: number | null = null
  ): Prosedur {
    return {
      id,
      peristiwa_id: "kematian",
      nama: `Prosedur ${id}`,
      instansi_id: "dukcapil-malang",
      kanal: "offline",
      estimasi_hari: 1,
      biaya: "Gratis (Rp 0)",
      tenggat_hari_dari_kejadian: tenggat,
      kondisi_aktivasi: { all: [] },
      deskripsi: `Deskripsi ${id}`,
      syarat_dokumen: syaratIds.map((docId) => ({
        id: docId,
        nama: `Dokumen ${docId}`,
        wajib: true,
      })),
      hasil_dokumen: hasilIds.map((docId) => ({
        id: docId,
        nama: `Dokumen ${docId}`,
      })),
    };
  }

  it("melempar SiklusGrafError eksplisit untuk siklus 2-node (A -> B -> A)", () => {
    const procA = buatProsedurMinimal("proc-a", ["doc-b"], ["doc-a"]);
    const procB = buatProsedurMinimal("proc-b", ["doc-a"], ["doc-b"]);

    expect(() => urutkanProsedurKahn([procA, procB])).toThrow(SiklusGrafError);
    try {
      urutkanProsedurKahn([procA, procB]);
    } catch (error) {
      expect(error).toBeInstanceOf(SiklusGrafError);
      const siklusErr = error as SiklusGrafError;
      expect(siklusErr.prosedurTerlibat).toEqual(["proc-a", "proc-b"]);
      expect(siklusErr.message).toContain("siklus");
    }
  });

  it("melempar SiklusGrafError eksplisit untuk siklus 3-node (A -> B -> C -> A)", () => {
    const procA = buatProsedurMinimal("proc-a", ["doc-c"], ["doc-a"]);
    const procB = buatProsedurMinimal("proc-b", ["doc-a"], ["doc-b"]);
    const procC = buatProsedurMinimal("proc-c", ["doc-b"], ["doc-c"]);

    expect(() => urutkanProsedurKahn([procA, procB, procC])).toThrow(
      SiklusGrafError
    );
  });

  it("melempar SiklusGrafError eksplisit untuk self-loop (A -> A)", () => {
    const procSelf = buatProsedurMinimal("proc-self", ["doc-x"], ["doc-x"]);
    expect(() => urutkanProsedurKahn([procSelf])).toThrow(SiklusGrafError);
  });

  it("menandai langkah paralel pada level yang sama dan non-paralel saat tunggal", () => {
    const p1 = buatProsedurMinimal("p1", [], ["d1"], 30);
    const p2a = buatProsedurMinimal("p2a", ["d1"], ["d2a"], 14);
    const p2b = buatProsedurMinimal("p2b", ["d1"], ["d2b"], 30);
    const p3 = buatProsedurMinimal("p3", ["d2a", "d2b"], ["d3"], 60);

    const hasil = urutkanProsedurKahn([p3, p2b, p1, p2a]);
    expect(hasil.map((h) => h.prosedur.id)).toEqual(["p1", "p2a", "p2b", "p3"]);

    expect(hasil[0]?.tahap_urutan).toBe(1);
    expect(hasil[0]?.bisa_paralel).toBe(false);

    expect(hasil[1]?.tahap_urutan).toBe(2);
    expect(hasil[1]?.bisa_paralel).toBe(true);
    expect(hasil[2]?.tahap_urutan).toBe(2);
    expect(hasil[2]?.bisa_paralel).toBe(true);

    expect(hasil[3]?.tahap_urutan).toBe(3);
    expect(hasil[3]?.bisa_paralel).toBe(false);
    expect(hasil[3]?.tergantung_pada).toEqual(["p2a", "p2b"]);
  });
});

describe("Rule Engine — Akurasi Perhitungan Tenggat & Ringkas Berkas Sekali Jalan", () => {
  it("menghitung tenggat lintas bulan dan tahun kabisat secara presisi", () => {
    // 2024 adalah tahun kabisat (Februari 29 hari): 2024-02-20 + 10 hari = 2024-03-01
    const kabisat = hitungTenggat("2024-02-20", 10, "2024-02-25");
    expect(kabisat).toEqual({
      tanggal_tenggat: "2024-03-01",
      sisa_hari: 5,
      sudah_lewat: false,
      status: "mendesak",
    });

    // Status aman (> 7 hari)
    const aman = hitungTenggat("2026-12-05", 30, "2026-12-12");
    expect(aman).toEqual({
      tanggal_tenggat: "2027-01-04",
      sisa_hari: 23,
      sudah_lewat: false,
      status: "aman",
    });

    // Status lewat (< 0 hari)
    const lewat = hitungTenggat("2026-10-01", 30, "2026-11-05");
    expect(lewat).toEqual({
      tanggal_tenggat: "2026-10-31",
      sisa_hari: -5,
      sudah_lewat: true,
      status: "lewat",
    });

    // Null jika tanpa tanggal kejadian atau tanpa tenggat
    expect(hitungTenggat(null, 30, "2026-12-12")).toBeNull();
    expect(hitungTenggat("2026-12-05", null, "2026-12-12")).toBeNull();
  });

  it("ringkasBerkasSekaliJalan menggabungkan dokumen per instansi tanpa duplikat dan mengecualikan dokumen internal instansi sama", () => {
    const ringkasan = ringkasBerkasSekaliJalan([
      {
        instansi: { id: "dukcapil-malang", nama: "Dispendukcapil Kota Malang" },
        dokumen_dibawa: [
          { id: "doc-kk", nama: "Kartu Keluarga Asli", wajib: true },
          { id: "doc-ktp", nama: "KTP-el Pelapor", wajib: true },
        ],
        dokumen_dihasilkan: [
          { id: "doc-akta", nama: "Kutipan Akta Kematian" },
        ],
      },
      {
        instansi: { id: "dukcapil-malang", nama: "Dispendukcapil Kota Malang" },
        dokumen_dibawa: [
          { id: "doc-akta", nama: "Kutipan Akta Kematian", wajib: true },
          { id: "doc-kk", nama: "Kartu Keluarga Asli", wajib: true },
          { id: "doc-formulir", nama: "Formulir F-1.02", wajib: true },
        ],
        dokumen_dihasilkan: [{ id: "doc-kk-baru", nama: "KK Terbaru" }],
      },
      {
        instansi: { id: "bpjs-kes-malang", nama: "BPJS Kesehatan Malang" },
        dokumen_dibawa: [
          { id: "doc-akta", nama: "Kutipan Akta Kematian", wajib: true },
          { id: "doc-jkn", nama: "Kartu JKN-KIS", wajib: true },
        ],
      },
    ]);

    expect(ringkasan).toEqual([
      {
        instansi_nama: "Dispendukcapil Kota Malang",
        dokumen_gabungan: [
          "Kartu Keluarga Asli",
          "KTP-el Pelapor",
          "Formulir F-1.02",
        ],
      },
      {
        instansi_nama: "BPJS Kesehatan Malang",
        dokumen_gabungan: ["Kutipan Akta Kematian", "Kartu JKN-KIS"],
      },
    ]);
  });
});
