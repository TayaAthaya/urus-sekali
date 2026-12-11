import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearJelaskanCache,
  getJelaskanCacheSize,
  jawabPertanyaanLangkah,
  jelaskanProsedur,
  LOCAL_TFIDF_SIMILARITY_THRESHOLD,
  PESAN_PENOLAKAN_SOPAN,
  type RagGenerateParams,
  type RagLlmClient,
} from "@/lib/ai/rag";
import { POST as postJelaskan } from "@/app/api/jelaskan/route";
import { POST as postChatLangkah } from "@/app/api/chat-langkah/route";

describe("RAG Pipeline & Validator Sitasi (Tahap 5)", () => {
  beforeEach(() => {
    clearJelaskanCache();
  });

  it("meloloskan penjelasan dengan sitasi valid dan mengembalikan daftar sitasi yang dirujuk", async () => {
    const generateText = vi
      .fn<RagLlmClient["generateText"]>()
      .mockResolvedValue({
        output_text:
          "Pengurusan Akta Kematian di Dispendukcapil Kota Malang gratis (Rp 0) dan dilaporkan paling lambat 30 hari [S1]. Bawa Surat Keterangan Kematian, KK asli, serta KTP-el pelapor dan 2 saksi [S2].",
      });

    const result = await jelaskanProsedur("proc-kematian-akta", {
      client: { generateText },
    });

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(result.ditolak).toBe(false);
    expect(result.fromCache).toBe(false);
    expect(result.penjelasan).toContain("[S1]");
    expect(result.penjelasan).toContain("[S2]");
    expect(result.penjelasan).not.toContain("\u2014");
    expect(result.sitasi).toHaveLength(2);
    expect(result.sitasi.map((s) => s.id)).toEqual(["S1", "S2"]);
    expect(result.sitasi[0].url).toBe("https://peraturan.bpk.go.id");
    expect(result.kontakInstansi?.nama).toContain("Dispendukcapil Kota Malang");
  });

  it("WAJIB menolak jawaban LLM tanpa sitasi (0 jawaban tanpa sitasi) dan tidak menyimpannya di cache", async () => {
    const generateText = vi
      .fn<RagLlmClient["generateText"]>()
      .mockResolvedValue({
        output_text:
          "Pengurusan Akta Kematian di Kota Malang gratis dan bisa diurus di MPP Merdeka.",
      });

    const result = await jelaskanProsedur("proc-kematian-akta", {
      client: { generateText },
    });

    expect(result.ditolak).toBe(true);
    expect(result.penjelasan).toBe(PESAN_PENOLAKAN_SOPAN);
    expect(result.sitasi).toEqual([]);
    expect(result.kontakInstansi).not.toBeNull();
    expect(getJelaskanCacheSize()).toBe(0);
  });

  it("WAJIB menolak jawaban LLM yang mengarang ID sitasi palsu ([S9])", async () => {
    const generateText = vi
      .fn<RagLlmClient["generateText"]>()
      .mockResolvedValue({
        output_text:
          "Pelaporan kematian wajib dilakukan dalam 30 hari [S1] dan wajib bayar biaya materai Rp 50.000 [S9].",
      });

    const result = await jawabPertanyaanLangkah(
      "proc-kematian-akta",
      "Apakah pengurusan akta kematian di Malang gratis dan berapa batas harinya?",
      {
        client: { generateText },
      }
    );

    expect(generateText).toHaveBeenCalledTimes(1);
    expect(result.ditolak).toBe(true);
    expect(result.jawaban).toBe(PESAN_PENOLAKAN_SOPAN);
    expect(result.sitasi).toEqual([]);
    expect(result.kontakInstansi?.nama).toContain("Dispendukcapil Kota Malang");
  });

  it("skenario demo 'Bukti tidak halu': menolak pertanyaan pembagian harta waris tanpa memanggil LLM dan menyertakan kontakInstansi", async () => {
    const generateText = vi.fn<RagLlmClient["generateText"]>();

    const resultWaris = await jawabPertanyaanLangkah(
      "proc-kematian-ahli-waris-rekening",
      "Bagaimana perhitungan pembagian harta waris tanah rumah antara anak laki-laki dan perempuan menurut hukum faraid?",
      {
        client: { generateText },
      }
    );

    expect(resultWaris.maxSimilarity).toBeLessThan(
      LOCAL_TFIDF_SIMILARITY_THRESHOLD
    );
    expect(generateText).not.toHaveBeenCalled();
    expect(resultWaris.ditolak).toBe(true);
    expect(resultWaris.jawaban).toBe(PESAN_PENOLAKAN_SOPAN);
    expect(resultWaris.sitasi).toEqual([]);
    expect(resultWaris.kontakInstansi).not.toBeNull();
    expect(resultWaris.kontakInstansi?.url_resmi).toBe("https://malangkota.go.id");

    const resultLuarTopik = await jawabPertanyaanLangkah(
      "proc-kematian-akta",
      "Berapa harga tiket kereta eksekutif ke Jakarta dan rekomendasi hotel dekat stasiun?",
      {
        client: { generateText },
      }
    );

    expect(resultLuarTopik.maxSimilarity).toBeLessThan(
      LOCAL_TFIDF_SIMILARITY_THRESHOLD
    );
    expect(generateText).not.toHaveBeenCalled();
    expect(resultLuarTopik.ditolak).toBe(true);
    expect(resultLuarTopik.jawaban).toBe(PESAN_PENOLAKAN_SOPAN);
    expect(resultLuarTopik.kontakInstansi?.nama).toContain(
      "Dispendukcapil Kota Malang"
    );
  });

  it("cache in-memory jelaskanProsedur bekerja pada pemanggilan kedua dan tidak meng-cache kegagalan/timeout", async () => {
    const failingClient: RagLlmClient = {
      generateText: vi
        .fn<RagLlmClient["generateText"]>()
        .mockRejectedValue(new Error("Upstream 503")),
    };

    const failedRes = await jelaskanProsedur("proc-kematian-klaim-taspen", {
      client: failingClient,
    });
    expect(failedRes.ditolak).toBe(true);
    expect(getJelaskanCacheSize()).toBe(0);

    const generateText = vi
      .fn<RagLlmClient["generateText"]>()
      .mockResolvedValue({
        output_text:
          "Ahli waris pensiunan PNS dapat mengajukan klaim Uang Duka Wafat dan pensiun terusan gratis di PT TASPEN Cabang Malang [S1].",
      });

    const firstOk = await jelaskanProsedur("proc-kematian-klaim-taspen", {
      client: { generateText },
    });
    expect(firstOk.ditolak).toBe(false);
    expect(firstOk.fromCache).toBe(false);
    expect(generateText).toHaveBeenCalledTimes(1);
    expect(getJelaskanCacheSize()).toBe(1);

    const secondOk = await jelaskanProsedur("proc-kematian-klaim-taspen", {
      client: { generateText },
    });
    expect(secondOk.ditolak).toBe(false);
    expect(secondOk.fromCache).toBe(true);
    expect(secondOk.penjelasan).toBe(firstOk.penjelasan);
    expect(generateText).toHaveBeenCalledTimes(1);
  });

  it("menyamarkan NIK dan nomor HP pengguna dengan maskPII() sebelum dikirim ke LLM", async () => {
    const captured: RagGenerateParams[] = [];
    const mockClient: RagLlmClient = {
      async generateText(params) {
        captured.push(params);
        return {
          output_text:
            "Layanan penerbitan Akta Kematian di Dispendukcapil Kota Malang gratis (Rp 0) dan batas pelaporannya 30 hari [S1].",
        };
      },
    };

    const pertanyaanDenganPII =
      "NIK ayah saya 3573011205900001 dan HP saya 081234567890, apakah penerbitan Akta Kematian di Dispendukcapil Kota Malang gratis?";

    const result = await jawabPertanyaanLangkah(
      "proc-kematian-akta",
      pertanyaanDenganPII,
      {
        client: mockClient,
      }
    );

    expect(result.ditolak).toBe(false);
    expect(captured).toHaveLength(1);
    const sentPrompt = captured[0].input;
    expect(sentPrompt).not.toContain("3573011205900001");
    expect(sentPrompt).not.toContain("081234567890");
    expect(sentPrompt).toContain("[NIK_TERSENSOR]");
    expect(sentPrompt).toContain("[NO_HP_TERSENSOR]");
    expect(result.maskedPertanyaan).toContain("[NIK_TERSENSOR]");
    expect(result.maskedPertanyaan).toContain("[NO_HP_TERSENSOR]");
  });

  it("API Route POST /api/jelaskan dan POST /api/chat-langkah bekerja end-to-end lokal", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    try {
      // Validasi 400 untuk payload tidak valid
      const badReq = new Request("http://localhost/api/chat-langkah", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prosedur_id: "proc-kematian-akta", pertanyaan: "a" }),
      });
      const badRes = await postChatLangkah(badReq);
      expect(badRes.status).toBe(400);

      // POST /api/jelaskan pertama -> fromCache: false
      const jelaskanReq1 = new Request("http://localhost/api/jelaskan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prosedur_id: "proc-kematian-akta" }),
      });
      const jelaskanRes1 = await postJelaskan(jelaskanReq1);
      expect(jelaskanRes1.status).toBe(200);
      const body1 = (await jelaskanRes1.json()) as {
        penjelasan: string;
        sitasi: Array<{ id: string }>;
        ditolak: boolean;
        fromCache: boolean;
      };
      expect(body1.ditolak).toBe(false);
      expect(body1.fromCache).toBe(false);
      expect(body1.sitasi.length).toBeGreaterThan(0);

      // POST /api/jelaskan kedua -> fromCache: true
      const jelaskanReq2 = new Request("http://localhost/api/jelaskan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prosedur_id: "proc-kematian-akta" }),
      });
      const jelaskanRes2 = await postJelaskan(jelaskanReq2);
      expect(jelaskanRes2.status).toBe(200);
      const body2 = (await jelaskanRes2.json()) as { fromCache: boolean };
      expect(body2.fromCache).toBe(true);

      // POST /api/chat-langkah relevan -> jawaban bersitasi
      const chatOkReq = new Request("http://localhost/api/chat-langkah", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prosedur_id: "proc-kematian-akta",
          pertanyaan: "Apa saja syarat dokumen untuk mengurus Akta Kematian?",
        }),
      });
      const chatOkRes = await postChatLangkah(chatOkReq);
      expect(chatOkRes.status).toBe(200);
      const chatOkBody = (await chatOkRes.json()) as {
        jawaban: string;
        sitasi: Array<{ id: string }>;
        ditolak: boolean;
      };
      expect(chatOkBody.ditolak).toBe(false);
      expect(chatOkBody.sitasi.length).toBeGreaterThan(0);

      // POST /api/chat-langkah di luar basis pengetahuan -> penolakan sopan + kontakInstansi
      const chatRefuseReq = new Request("http://localhost/api/chat-langkah", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prosedur_id: "proc-kematian-akta",
          pertanyaan: "Bagaimana cara menghitung pembagian harta waris tanah?",
        }),
      });
      const chatRefuseRes = await postChatLangkah(chatRefuseReq);
      expect(chatRefuseRes.status).toBe(200);
      const chatRefuseBody = (await chatRefuseRes.json()) as {
        jawaban: string;
        sitasi: unknown[];
        ditolak: boolean;
        kontakInstansi: { nama: string } | null;
      };
      expect(chatRefuseBody.ditolak).toBe(true);
      expect(chatRefuseBody.jawaban).toBe(PESAN_PENOLAKAN_SOPAN);
      expect(chatRefuseBody.sitasi).toEqual([]);
      expect(chatRefuseBody.kontakInstansi?.nama).toContain(
        "Dispendukcapil Kota Malang"
      );
    } finally {
      if (prevKey !== undefined) {
        process.env.GEMINI_API_KEY = prevKey;
      }
    }
  });
});
