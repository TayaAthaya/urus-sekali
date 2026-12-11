import { GoogleGenAI } from "@google/genai";
import { DEFAULT_GEMINI_MODEL } from "@/lib/ai/extract-fakta";
import { maskPII } from "@/lib/ai/pii-filter";
import {
  getKontakInstansiByProsedurId,
  getSumberChunksByProsedurId,
  retrieveSumberChunks,
  type KontakInstansi,
  type RetrieveSumberChunksOptions,
  type RetrieveSumberChunksResult,
  type SumberChunkRecord,
} from "@/lib/db/sumber-chunk-repository";
import { getSupabaseAdminClient } from "@/lib/db/supabase-client";

export const DEFAULT_EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMENSION = 768;
export const DEFAULT_RAG_TIMEOUT_MS = 10000;

export const PGVECTOR_SIMILARITY_THRESHOLD = 0.55;
export const LOCAL_TFIDF_SIMILARITY_THRESHOLD = 0.18;

export const PESAN_PENOLAKAN_SOPAN =
  "Informasi ini belum tersedia di basis pengetahuan kami.";

export interface SitasiItem {
  id: string;
  judul: string;
  url: string;
  tanggal_verifikasi: string;
  kutipan: string;
}

export interface JelaskanResult {
  penjelasan: string;
  sitasi: SitasiItem[];
  ditolak: boolean;
  kontakInstansi: KontakInstansi | null;
  fromCache: boolean;
}

export interface ChatLangkahResult {
  jawaban: string;
  sitasi: SitasiItem[];
  ditolak: boolean;
  kontakInstansi: KontakInstansi | null;
  maskedPertanyaan: string;
  maxSimilarity: number;
}

export interface RagGenerateParams {
  model: string;
  input: string;
  system_instruction: string;
  store: boolean;
}

export interface RagLlmClient {
  generateText(
    params: RagGenerateParams
  ): Promise<{ output_text?: string | null }>;
  embedText?(text: string, dimensions: number): Promise<number[] | null>;
}

export interface RagPipelineOptions {
  client?: RagLlmClient;
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
  bypassCache?: boolean;
  similarityThreshold?: number;
  retrieveChunksFn?: (
    options: RetrieveSumberChunksOptions
  ) => Promise<RetrieveSumberChunksResult>;
  getChunksByProsedurFn?: (
    prosedurId: string,
    limit?: number
  ) => Promise<SumberChunkRecord[]>;
  getKontakFn?: (prosedurId: string) => Promise<KontakInstansi | null>;
}

interface LabeledChunk {
  citationId: string;
  record: SumberChunkRecord;
}

const jelaskanCache = new Map<string, Omit<JelaskanResult, "fromCache">>();

export function clearJelaskanCache(): void {
  jelaskanCache.clear();
}

export function getJelaskanCacheSize(): number {
  return jelaskanCache.size;
}

function sanitizeNoEmDash(text: string): string {
  return text
    .replace(/\u2014/g, " - ")
    .replace(/\u2013/g, " - ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function trimKutipan(teks: string, maxLen = 240): string {
  const cleaned = sanitizeNoEmDash(teks);
  if (cleaned.length <= maxLen) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxLen - 3).trim()}...`;
}

function labelChunks(records: SumberChunkRecord[]): LabeledChunk[] {
  return records.map((record, idx) => ({
    citationId: `S${idx + 1}`,
    record,
  }));
}

export interface CitationValidationResult {
  valid: boolean;
  cleanedText: string;
  sitasi: SitasiItem[];
  invalidIds: string[];
}

/**
 * Validator Pasca-Generasi (Zero Uncited Answers):
 * 1. Jawaban wajib memuat minimal 1 ID sitasi valid (mis. [S1], [S2]).
 * 2. Dilarang memuat ID sitasi palsu yang tidak ada pada chunk terambil.
 * 3. Hanya sumber yang benar-benar dirujuk yang dikembalikan di daftar `sitasi`.
 */
export function validateCitedAnswer(
  rawText: string | null | undefined,
  labeledChunks: LabeledChunk[]
): CitationValidationResult {
  if (!rawText || !rawText.trim()) {
    return {
      valid: false,
      cleanedText: "",
      sitasi: [],
      invalidIds: [],
    };
  }

  const cleanedText = sanitizeNoEmDash(rawText);
  const validMap = new Map<string, LabeledChunk>();
  for (const item of labeledChunks) {
    validMap.set(item.citationId, item);
  }

  const bracketRegex = /\[([^\]]+)\]/g;
  const citedIdsOrder: string[] = [];
  const citedIdSet = new Set<string>();
  const invalidIds: string[] = [];

  let match: RegExpExecArray | null = bracketRegex.exec(cleanedText);
  while (match !== null) {
    const inner = match[1].trim();
    // Cek token berbentuk S<angka> (mendukung [S1] maupun [S1, S2])
    const parts = inner.split(",").map((part) => part.trim());
    const looksLikeCitationGroup =
      parts.length > 0 && parts.every((part) => /^S\d+$/i.test(part));

    if (looksLikeCitationGroup) {
      for (const part of parts) {
        const normalizedId = part.toUpperCase();
        if (validMap.has(normalizedId)) {
          if (!citedIdSet.has(normalizedId)) {
            citedIdSet.add(normalizedId);
            citedIdsOrder.push(normalizedId);
          }
        } else {
          invalidIds.push(normalizedId);
        }
      }
    }

    match = bracketRegex.exec(cleanedText);
  }

  if (citedIdsOrder.length === 0 || invalidIds.length > 0) {
    return {
      valid: false,
      cleanedText,
      sitasi: [],
      invalidIds,
    };
  }

  const sitasi: SitasiItem[] = citedIdsOrder.map((id) => {
    const chunk = validMap.get(id) as LabeledChunk;
    return {
      id,
      judul: chunk.record.judul,
      url: chunk.record.url,
      tanggal_verifikasi: chunk.record.tanggal_verifikasi,
      kutipan: trimKutipan(chunk.record.teks),
    };
  });

  return {
    valid: true,
    cleanedText,
    sitasi,
    invalidIds: [],
  };
}

function buildRagSystemInstruction(mode: "jelaskan" | "chat"): string {
  const tujuan =
    mode === "jelaskan"
      ? "Tugas Anda adalah menjelaskan langkah administrasi publik Kota Malang secara ringkas dan mudah dipahami."
      : "Tugas Anda adalah menjawab pertanyaan warga tentang satu langkah administrasi publik Kota Malang.";

  return [
    "Anda adalah asisten informasi administrasi publik Kota Malang (UrusSekali).",
    tujuan,
    "Aturan ketat:",
    "1. Tulis dalam Bahasa Indonesia sederhana (setara lulusan SMP), sopan, tenang, dan langsung ke inti.",
    "2. DILARANG memakai karakter em dash.",
    "3. Jawab HANYA berdasarkan potongan sumber resmi yang diberikan ([S1], [S2], dst.). Dilarang menambah syarat, biaya, atau aturan dari luar sumber.",
    "4. WAJIB menyertakan ID sitasi seperti [S1] atau [S2] di setiap pernyataan faktual, dan hanya gunakan ID yang benar-benar tersedia pada daftar sumber.",
    "5. Jangan meminta atau mengulang data identitas pribadi (NIK, nomor KK, nomor HP, nomor rekening).",
  ].join("\n");
}

function buildContextBlock(labeledChunks: LabeledChunk[]): string {
  return labeledChunks
    .map(
      (item) =>
        `[${item.citationId}] ${item.record.judul} (Terverifikasi ${item.record.tanggal_verifikasi}):\n${item.record.teks}`
    )
    .join("\n\n");
}

function synthesizeLocalCitedAnswer(
  labeledChunks: LabeledChunk[],
  mode: "jelaskan" | "chat"
): string {
  const selected = labeledChunks.slice(0, 2);
  if (selected.length === 0) {
    return "";
  }

  if (mode === "jelaskan") {
    const sentences = selected.map(
      (item) => `${sanitizeNoEmDash(item.record.teks)} [${item.citationId}]`
    );
    return sentences.join(" ");
  }

  const primary = selected[0];
  return `Berdasarkan sumber resmi yang tersedia, ${sanitizeNoEmDash(primary.record.teks)} [${primary.citationId}]`;
}

function createDefaultRagClient(apiKey: string): RagLlmClient {
  const ai = new GoogleGenAI({ apiKey });

  return {
    async generateText(params: RagGenerateParams) {
      const interaction = await ai.interactions.create({
        model: params.model,
        input: params.input,
        system_instruction: params.system_instruction,
        store: params.store,
      });
      return { output_text: interaction.output_text ?? null };
    },
    async embedText(text: string, dimensions: number) {
      try {
        const response = await ai.models.embedContent({
          model: DEFAULT_EMBEDDING_MODEL,
          contents: text,
          config: {
            outputDimensionality: dimensions,
          },
        });
        const values = response.embeddings?.[0]?.values;
        if (values && values.length === dimensions) {
          return values;
        }
        return null;
      } catch {
        return null;
      }
    },
  };
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_resolve, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`RAG request timeout after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

function resolveRagClient(options: RagPipelineOptions): RagLlmClient | null {
  if (options.client) {
    return options.client;
  }
  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return createDefaultRagClient(apiKey);
}

/**
 * Menghasilkan penjelasan Bahasa Indonesia sederhana untuk satu langkah prosedur
 * dengan sitasi wajib dan cache in-memory (hanya menyimpan respons valid).
 */
export async function jelaskanProsedur(
  prosedurId: string,
  options: RagPipelineOptions = {}
): Promise<JelaskanResult> {
  const cleanId = prosedurId.trim();

  if (!options.bypassCache) {
    const cached = jelaskanCache.get(cleanId);
    if (cached) {
      return {
        ...cached,
        fromCache: true,
      };
    }
  }

  const getKontak = options.getKontakFn ?? getKontakInstansiByProsedurId;
  const getChunks = options.getChunksByProsedurFn ?? getSumberChunksByProsedurId;

  const [kontakInstansi, chunks] = await Promise.all([
    getKontak(cleanId),
    getChunks(cleanId, 4),
  ]);

  if (chunks.length === 0) {
    return {
      penjelasan: PESAN_PENOLAKAN_SOPAN,
      sitasi: [],
      ditolak: true,
      kontakInstansi,
      fromCache: false,
    };
  }

  const labeled = labelChunks(chunks);
  const client = resolveRagClient(options);
  const model =
    options.model ?? process.env.GEMINI_MODEL?.trim() ?? DEFAULT_GEMINI_MODEL;
  const timeoutMs = options.timeoutMs ?? DEFAULT_RAG_TIMEOUT_MS;

  let rawAnswer: string | null | undefined;
  if (client) {
    const promptInput = [
      "Ringkas langkah berikut dalam 2 sampai 4 kalimat Bahasa Indonesia sederhana untuk warga Kota Malang.",
      "Wajib sertakan ID sitasi [S1], [S2], dst. sesuai potongan sumber berikut:",
      "",
      buildContextBlock(labeled),
    ].join("\n");

    try {
      const response = await withTimeout(
        client.generateText({
          model,
          input: promptInput,
          system_instruction: buildRagSystemInstruction("jelaskan"),
          store: false,
        }),
        timeoutMs
      );
      rawAnswer = response.output_text;
    } catch {
      return {
        penjelasan: PESAN_PENOLAKAN_SOPAN,
        sitasi: [],
        ditolak: true,
        kontakInstansi,
        fromCache: false,
      };
    }
  } else {
    rawAnswer = synthesizeLocalCitedAnswer(labeled, "jelaskan");
  }

  const validation = validateCitedAnswer(rawAnswer, labeled);
  if (!validation.valid) {
    return {
      penjelasan: PESAN_PENOLAKAN_SOPAN,
      sitasi: [],
      ditolak: true,
      kontakInstansi,
      fromCache: false,
    };
  }

  const successPayload: Omit<JelaskanResult, "fromCache"> = {
    penjelasan: validation.cleanedText,
    sitasi: validation.sitasi,
    ditolak: false,
    kontakInstansi,
  };

  // Simpan ke cache HANYA jika berhasil (ditolak: false)
  if (!options.bypassCache) {
    jelaskanCache.set(cleanId, successPayload);
  }

  return {
    ...successPayload,
    fromCache: false,
  };
}

/**
 * Menjawab pertanyaan pengguna untuk satu langkah prosedur menggunakan RAG ketat:
 * - maskPII wajib sebelum retrieval & LLM
 * - ambang batas kemiripan eksplisit (jika di bawah ambang, TIDAK memanggil LLM)
 * - validator sitasi wajib pasca-generasi (0 jawaban tanpa sitasi)
 */
export async function jawabPertanyaanLangkah(
  prosedurId: string,
  pertanyaan: string,
  options: RagPipelineOptions = {}
): Promise<ChatLangkahResult> {
  const cleanId = prosedurId.trim();
  const maskedPertanyaan = maskPII(pertanyaan.trim());

  const getKontak = options.getKontakFn ?? getKontakInstansiByProsedurId;
  const retrieveFn = options.retrieveChunksFn ?? retrieveSumberChunks;
  const client = resolveRagClient(options);

  // Hitung embedding 768 dimensi hanya jika Supabase aktif & client mendukung embedText
  let queryEmbedding: number[] | null = null;
  if (getSupabaseAdminClient() && client?.embedText) {
    queryEmbedding = await client.embedText(
      maskedPertanyaan,
      EMBEDDING_DIMENSION
    );
  }

  const [kontakInstansi, retrieved] = await Promise.all([
    getKontak(cleanId),
    retrieveFn({
      prosedurId: cleanId,
      query: maskedPertanyaan,
      queryEmbedding,
      limit: 4,
    }),
  ]);

  const threshold =
    options.similarityThreshold ??
    (retrieved.mode === "pgvector"
      ? PGVECTOR_SIMILARITY_THRESHOLD
      : LOCAL_TFIDF_SIMILARITY_THRESHOLD);

  // Gate ketat: skor di bawah ambang batas -> JANGAN panggil LLM
  if (retrieved.chunks.length === 0 || retrieved.maxScore < threshold) {
    return {
      jawaban: PESAN_PENOLAKAN_SOPAN,
      sitasi: [],
      ditolak: true,
      kontakInstansi,
      maskedPertanyaan,
      maxSimilarity: retrieved.maxScore,
    };
  }

  const eligibleChunks = retrieved.chunks.filter(
    (chunk) => chunk.similarity >= threshold * 0.6
  );
  const labeled = labelChunks(
    eligibleChunks.length > 0 ? eligibleChunks : [retrieved.chunks[0]]
  );

  const model =
    options.model ?? process.env.GEMINI_MODEL?.trim() ?? DEFAULT_GEMINI_MODEL;
  const timeoutMs = options.timeoutMs ?? DEFAULT_RAG_TIMEOUT_MS;

  let rawAnswer: string | null | undefined;
  if (client) {
    const promptInput = [
      `Pertanyaan warga (PII sudah disamarkan): ${maskedPertanyaan}`,
      "",
      "Jawab pertanyaan di atas secara singkat dalam Bahasa Indonesia sederhana HANYA dari potongan sumber resmi berikut.",
      "Wajib sertakan ID sitasi [S1], [S2], dst.:",
      "",
      buildContextBlock(labeled),
    ].join("\n");

    try {
      const response = await withTimeout(
        client.generateText({
          model,
          input: promptInput,
          system_instruction: buildRagSystemInstruction("chat"),
          store: false,
        }),
        timeoutMs
      );
      rawAnswer = response.output_text;
    } catch {
      return {
        jawaban: PESAN_PENOLAKAN_SOPAN,
        sitasi: [],
        ditolak: true,
        kontakInstansi,
        maskedPertanyaan,
        maxSimilarity: retrieved.maxScore,
      };
    }
  } else {
    rawAnswer = synthesizeLocalCitedAnswer(labeled, "chat");
  }

  const validation = validateCitedAnswer(rawAnswer, labeled);
  if (!validation.valid) {
    return {
      jawaban: PESAN_PENOLAKAN_SOPAN,
      sitasi: [],
      ditolak: true,
      kontakInstansi,
      maskedPertanyaan,
      maxSimilarity: retrieved.maxScore,
    };
  }

  return {
    jawaban: validation.cleanedText,
    sitasi: validation.sitasi,
    ditolak: false,
    kontakInstansi,
    maskedPertanyaan,
    maxSimilarity: retrieved.maxScore,
  };
}
