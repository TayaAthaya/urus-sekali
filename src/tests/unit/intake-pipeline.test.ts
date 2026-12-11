import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_GEMINI_MODEL,
  extractFakta,
  type GeminiCreateParams,
  type GeminiInteractionClient,
} from "@/lib/ai/extract-fakta";
import { POST as postIntake } from "@/app/api/intake/route";
import { POST as postPetaUrusan } from "@/app/api/peta-urusan/route";
import { GET as getRencanaByToken } from "@/app/api/rencana/[token]/route";

const VALID_FAKTA_KELAHIRAN = {
  peristiwa: "kelahiran",
  tanggal_kejadian: "2026-12-10",
  kecamatan_malang: "Blimbing",
  hubungan_pelapor: "orang_tua",
  status_pegawai: null,
  peserta_bpjs_kesehatan: "ya",
  peserta_bpjs_ketenagakerjaan: null,
  jenis_pernikahan: null,
  jenis_pindah: null,
};

describe("extractFakta pipeline", () => {
  it("berhasil mengekstrak fakta valid dari mock Gemini client dan menyamarkan PII sebelum dikirim", async () => {
    const capturedParams: GeminiCreateParams[] = [];
    const mockClient: GeminiInteractionClient = {
      async createInteraction(params) {
        capturedParams.push(params);
        return {
          output_text: JSON.stringify(VALID_FAKTA_KELAHIRAN),
        };
      },
    };

    const ceritaDenganPII =
      "Anak kami baru lahir 2026-12-10 di Blimbing. NIK saya 3573011205900001, KK 3573010101010002, HP 081234567890, email ortu@malang.id, rek BCA 1234567890.";

    const result = await extractFakta(ceritaDenganPII, {
      client: mockClient,
      disableDemoPreset: true,
    });

    expect(result.fallbackRequired).toBe(false);
    if (!result.fallbackRequired) {
      expect(result.fakta).toEqual(VALID_FAKTA_KELAHIRAN);
      expect(result.fromDemoPreset).toBe(false);
    }

    expect(capturedParams).toHaveLength(1);
    const sent = capturedParams[0];
    expect(sent.model).toBe(DEFAULT_GEMINI_MODEL);
    expect(sent.store).toBe(false);

    // Pastikan tidak ada PII mentah yang terkirim ke client LLM
    expect(sent.input).not.toContain("3573011205900001");
    expect(sent.input).not.toContain("3573010101010002");
    expect(sent.input).not.toContain("081234567890");
    expect(sent.input).not.toContain("ortu@malang.id");
    expect(sent.input).not.toContain("1234567890");
    expect(sent.input).toContain("[NIK_TERSENSOR]");
    expect(sent.input).toContain("[NO_HP_TERSENSOR]");
    expect(sent.input).toContain("[EMAIL_TERSENSOR]");
    expect(sent.input).toContain("[REKENING_TERSENSOR]");
  });

  it("melakukan retry 1x saat output pertama tidak valid JSON/Zod dan berhasil di percobaan kedua", async () => {
    const createInteraction = vi
      .fn<GeminiInteractionClient["createInteraction"]>()
      .mockResolvedValueOnce({
        // Gagal validasi: field tambahan PII + tanggal salah format
        output_text: JSON.stringify({
          ...VALID_FAKTA_KELAHIRAN,
          nama_lengkap: "Budi",
        }),
      })
      .mockResolvedValueOnce({
        output_text: JSON.stringify(VALID_FAKTA_KELAHIRAN),
      });

    const result = await extractFakta(
      "Bayi kami lahir kemarin di Kecamatan Blimbing.",
      {
        client: { createInteraction },
        disableDemoPreset: true,
      }
    );

    expect(createInteraction).toHaveBeenCalledTimes(2);
    const secondCallInput = createInteraction.mock.calls[1][0].input;
    expect(secondCallInput).toContain("gagal validasi skema Zod");

    expect(result.fallbackRequired).toBe(false);
    if (!result.fallbackRequired) {
      expect(result.fakta.peristiwa).toBe("kelahiran");
      expect(result.fakta.kecamatan_malang).toBe("Blimbing");
    }
  });

  it("mengaktifkan fallback bila retry tetap gagal validasi", async () => {
    const createInteraction = vi
      .fn<GeminiInteractionClient["createInteraction"]>()
      .mockResolvedValue({
        output_text: "{ invalid json",
      });

    const result = await extractFakta("Saya mau pindah domisili ke Sukun.", {
      client: { createInteraction },
      disableDemoPreset: true,
    });

    expect(createInteraction).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      fallbackRequired: true,
      reason: "validation_failed",
      maskedInput: "Saya mau pindah domisili ke Sukun.",
    });
  });

  it("mengaktifkan fallback saat API error", async () => {
    const createInteraction = vi
      .fn<GeminiInteractionClient["createInteraction"]>()
      .mockRejectedValue(new Error("Upstream 503"));

    const result = await extractFakta("Saya mau menikah bulan depan.", {
      client: { createInteraction },
      disableDemoPreset: true,
    });

    expect(createInteraction).toHaveBeenCalledTimes(1);
    expect(result.fallbackRequired).toBe(true);
    if (result.fallbackRequired) {
      expect(result.reason).toBe("api_error");
    }
  });

  it("mengaktifkan fallback saat timeout", async () => {
    const mockClient: GeminiInteractionClient = {
      createInteraction: () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({ output_text: JSON.stringify(VALID_FAKTA_KELAHIRAN) });
          }, 200);
        }),
    };

    const result = await extractFakta("Saya mau menikah di Klojen.", {
      client: mockClient,
      timeoutMs: 20,
      disableDemoPreset: true,
    });

    expect(result.fallbackRequired).toBe(true);
    if (result.fallbackRequired) {
      expect(result.reason).toBe("timeout");
    }
  });

  it("mengaktifkan fallback bila GEMINI_API_KEY belum disetel dan bukan preset demo", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    try {
      const result = await extractFakta(
        "Kami berencana pindah domisili antar kota bulan depan."
      );
      expect(result.fallbackRequired).toBe(true);
      if (result.fallbackRequired) {
        expect(result.reason).toBe("missing_api_key");
      }
    } finally {
      if (prevKey !== undefined) {
        process.env.GEMINI_API_KEY = prevKey;
      }
    }
  });

  it("menggunakan preset demo deterministik untuk skenario utama Lowokwaru tanpa memanggil API", async () => {
    const createInteraction = vi.fn<GeminiInteractionClient["createInteraction"]>();
    const result = await extractFakta(
      "ayah saya meninggal minggu lalu, beliau pensiunan guru, domisili Lowokwaru",
      {
        client: { createInteraction },
        referenceDate: "2026-12-12",
      }
    );

    expect(createInteraction).not.toHaveBeenCalled();
    expect(result.fallbackRequired).toBe(false);
    if (!result.fallbackRequired) {
      expect(result.fromDemoPreset).toBe(true);
      expect(result.fakta).toEqual({
        peristiwa: "kematian",
        tanggal_kejadian: "2026-12-05",
        kecamatan_malang: "Lowokwaru",
        hubungan_pelapor: "anak",
        status_pegawai: "pensiunan_pns",
        peserta_bpjs_kesehatan: null,
        peserta_bpjs_ketenagakerjaan: null,
        jenis_pernikahan: null,
        jenis_pindah: null,
      });
    }
  });
});

describe("API Route P0 end-to-end lokal", () => {
  it("POST /api/intake mengembalikan fakta dan pertanyaan klarifikasi untuk skenario demo", async () => {
    const request = new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cerita:
          "ayah saya meninggal minggu lalu, beliau pensiunan guru, domisili Lowokwaru",
      }),
    });

    const response = await postIntake(request);
    expect(response.status).toBe(200);

    const json = (await response.json()) as {
      fallbackRequired: boolean;
      fakta: { peristiwa: string; status_pegawai: string };
      pertanyaanKlarifikasi: Array<{ field: string }>;
    };

    expect(json.fallbackRequired).toBe(false);
    expect(json.fakta.peristiwa).toBe("kematian");
    expect(json.fakta.status_pegawai).toBe("pensiunan_pns");
    // BPJS Kesehatan & BPJS Ketenagakerjaan masih null -> ditanyakan di klarifikasi
    expect(json.pertanyaanKlarifikasi.map((q) => q.field)).toEqual([
      "peserta_bpjs_kesehatan",
      "peserta_bpjs_ketenagakerjaan",
    ]);
  });

  it("POST /api/peta-urusan menolak payload yang mengandung field PII via FaktaSchema.strict()", async () => {
    const request = new Request("http://localhost/api/peta-urusan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fakta: {
          ...VALID_FAKTA_KELAHIRAN,
          nik: "3573011205900001",
        },
      }),
    });

    const response = await postPetaUrusan(request);
    expect(response.status).toBe(400);
  });

  it("POST /api/peta-urusan -> cache hit & GET /api/rencana/[token] bekerja end-to-end", async () => {
    const faktaInput = {
      peristiwa: "kematian",
      tanggal_kejadian: "2026-12-05",
      kecamatan_malang: "Lowokwaru",
      hubungan_pelapor: "anak",
      status_pegawai: "pensiunan_pns",
      peserta_bpjs_kesehatan: "ya",
      peserta_bpjs_ketenagakerjaan: "tidak",
      jenis_pernikahan: null,
      jenis_pindah: null,
    };

    const req1 = new Request("http://localhost/api/peta-urusan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fakta: faktaInput }),
    });
    const res1 = await postPetaUrusan(req1);
    expect(res1.status).toBe(200);
    const body1 = (await res1.json()) as {
      token_akses: string;
      fromCache: boolean;
      petaUrusan: { ringkasan: { total_urusan: number }; langkah: unknown[] };
    };
    expect(body1.token_akses).toMatch(/^[a-f0-9]{64}$/);
    expect(body1.petaUrusan.ringkasan.total_urusan).toBeGreaterThan(0);

    // Panggilan kedua dengan fakta sama harus memakai cache
    const req2 = new Request("http://localhost/api/peta-urusan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fakta: faktaInput }),
    });
    const res2 = await postPetaUrusan(req2);
    expect(res2.status).toBe(200);
    const body2 = (await res2.json()) as { fromCache: boolean };
    expect(body2.fromCache).toBe(true);

    // Ambil ulang via GET /api/rencana/[token]
    const getReq = new Request(
      `http://localhost/api/rencana/${body1.token_akses}`
    );
    const getRes = await getRencanaByToken(getReq, {
      params: Promise.resolve({ token: body1.token_akses }),
    });
    expect(getRes.status).toBe(200);
    const getBody = (await getRes.json()) as {
      token_akses: string;
      fakta: { peristiwa: string };
      petaUrusan: { ringkasan: { total_urusan: number } };
    };
    expect(getBody.token_akses).toBe(body1.token_akses);
    expect(getBody.fakta.peristiwa).toBe("kematian");
    expect(getBody.petaUrusan.ringkasan.total_urusan).toBe(
      body1.petaUrusan.ringkasan.total_urusan
    );
  });
});
