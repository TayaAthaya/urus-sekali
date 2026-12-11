import { GoogleGenAI } from "@google/genai";
import { maskPII } from "@/lib/ai/pii-filter";
import { FaktaSchema, type Fakta } from "@/lib/schemas";

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
export const DEFAULT_EXTRACT_TIMEOUT_MS = 8000;

export type ExtractFaktaReason =
  | "missing_api_key"
  | "timeout"
  | "api_error"
  | "validation_failed";

export type ExtractFaktaResult =
  | {
      fallbackRequired: false;
      fakta: Fakta;
      fromDemoPreset: boolean;
      maskedInput: string;
    }
  | {
      fallbackRequired: true;
      reason: ExtractFaktaReason;
      maskedInput: string;
    };

export interface GeminiCreateParams {
  model: string;
  input: string;
  system_instruction: string;
  store: boolean;
  response_format: {
    type: "text";
    mime_type: "application/json";
    schema: Record<string, unknown>;
  };
}

export interface GeminiInteractionClient {
  createInteraction(
    params: GeminiCreateParams
  ): Promise<{ output_text?: string | null }>;
}

export interface ExtractFaktaOptions {
  client?: GeminiInteractionClient;
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
  referenceDate?: string;
  disableDemoPreset?: boolean;
}

const FAKTA_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: [
    "peristiwa",
    "tanggal_kejadian",
    "kecamatan_malang",
    "hubungan_pelapor",
    "status_pegawai",
    "peserta_bpjs_kesehatan",
    "peserta_bpjs_ketenagakerjaan",
    "jenis_pernikahan",
    "jenis_pindah",
  ],
  properties: {
    peristiwa: {
      type: "string",
      enum: ["kelahiran", "pernikahan", "kematian", "pindah_domisili"],
    },
    tanggal_kejadian: {
      type: ["string", "null"],
      description: "Tanggal kejadian format YYYY-MM-DD, atau null jika tidak pasti.",
    },
    kecamatan_malang: {
      type: ["string", "null"],
      enum: ["Blimbing", "Kedungkandang", "Klojen", "Lowokwaru", "Sukun", null],
    },
    hubungan_pelapor: {
      type: ["string", "null"],
      description:
        "Hubungan pelapor dengan subjek peristiwa (mis. anak, istri, suami, orang_tua, diri_sendiri), atau null.",
    },
    status_pegawai: {
      type: ["string", "null"],
      enum: [
        "pns_aktif",
        "pensiunan_pns",
        "swasta",
        "mandiri",
        "tidak_bekerja",
        "tidak_tahu",
        null,
      ],
    },
    peserta_bpjs_kesehatan: {
      type: ["string", "null"],
      enum: ["ya", "tidak", "tidak_tahu", null],
    },
    peserta_bpjs_ketenagakerjaan: {
      type: ["string", "null"],
      enum: ["ya", "tidak", "tidak_tahu", null],
    },
    jenis_pernikahan: {
      type: ["string", "null"],
      enum: ["islam_kua", "non_islam_dukcapil", "beda_agama", null],
    },
    jenis_pindah: {
      type: ["string", "null"],
      enum: ["antar_kota", "antar_kecamatan", "dalam_kecamatan", null],
    },
  },
};

function getTodayIsoWib(referenceDate?: string): string {
  if (referenceDate && /^\d{4}-\d{2}-\d{2}$/.test(referenceDate)) {
    return referenceDate;
  }
  const nowWib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return nowWib.toISOString().slice(0, 10);
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return utc.toISOString().slice(0, 10);
}

/**
 * Preset demo deterministik untuk skenario utama Kota Malang agar respons
 * tetap instan dan stabil saat demo berlangsung.
 */
function matchDemoPreset(
  maskedText: string,
  referenceDate?: string
): Fakta | null {
  const normalized = maskedText.toLowerCase().replace(/\s+/g, " ").trim();

  const isMainDeathDemo =
    (normalized.includes("ayah") || normalized.includes("bapak")) &&
    normalized.includes("meninggal") &&
    normalized.includes("pensiunan") &&
    normalized.includes("guru") &&
    normalized.includes("lowokwaru");

  if (!isMainDeathDemo) {
    return null;
  }

  const todayIso = getTodayIsoWib(referenceDate);
  const tanggalKejadian = normalized.includes("minggu lalu")
    ? addDaysIso(todayIso, -7)
    : null;

  return FaktaSchema.parse({
    peristiwa: "kematian",
    tanggal_kejadian: tanggalKejadian,
    kecamatan_malang: "Lowokwaru",
    hubungan_pelapor: "anak",
    status_pegawai: "pensiunan_pns",
    peserta_bpjs_kesehatan: null,
    peserta_bpjs_ketenagakerjaan: null,
    jenis_pernikahan: null,
    jenis_pindah: null,
  });
}

function buildSystemInstruction(todayIso: string): string {
  return [
    "Anda adalah ekstraktor fakta administrasi publik Kota Malang.",
    `Tanggal referensi hari ini (WIB): ${todayIso}.`,
    "Tugas Anda HANYA mengekstrak fakta non-identitas ke JSON sesuai skema FaktaSchema.",
    "Aturan ketat:",
    "1. Jangan pernah menyertakan atau menebak data PII (nama lengkap, NIK, nomor KK, nomor HP, rekening, alamat detail).",
    "2. Field yang tidak disebutkan dengan jelas harus bernilai null (kecuali peristiwa wajib dipilih salah satu dari enum).",
    "3. Guru PNS/ASN yang sudah pensiun dipetakan ke status_pegawai = 'pensiunan_pns'.",
    "4. DILARANG menentukan urutan langkah, menghitung tenggat waktu prosedur, atau menambah syarat dokumen baru.",
    "5. Keluarkan hanya JSON valid sesuai schema.",
  ].join("\n");
}

function createDefaultGeminiClient(apiKey: string): GeminiInteractionClient {
  const ai = new GoogleGenAI({ apiKey });
  return {
    async createInteraction(params: GeminiCreateParams) {
      const interaction = await ai.interactions.create({
        model: params.model,
        input: params.input,
        system_instruction: params.system_instruction,
        store: params.store,
        response_format: params.response_format,
      });
      return { output_text: interaction.output_text ?? null };
    },
  };
}

class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TimeoutError";
  }
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_resolve, reject) => {
        timer = setTimeout(() => {
          reject(new TimeoutError(`Gemini request timeout after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

function parseAndValidateFakta(rawText: string | null | undefined):
  | { ok: true; data: Fakta }
  | { ok: false; errorSummary: string } {
  if (!rawText || !rawText.trim()) {
    return { ok: false, errorSummary: "Respons LLM kosong." };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return { ok: false, errorSummary: "Output bukan JSON valid." };
  }

  const validated = FaktaSchema.safeParse(parsedJson);
  if (!validated.success) {
    const ringkas = validated.error.issues
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
      .join("; ");
    return { ok: false, errorSummary: ringkas };
  }

  return { ok: true, data: validated.data };
}

/**
 * Mengekstrak fakta non-identitas dari narasi warga dengan filter PII wajib,
 * preset demo deterministik, validasi Zod ketat, maks 1x retry, dan fallback aman.
 */
export async function extractFakta(
  cerita: string,
  options: ExtractFaktaOptions = {}
): Promise<ExtractFaktaResult> {
  const maskedInput = maskPII(cerita);

  if (!options.disableDemoPreset) {
    const preset = matchDemoPreset(maskedInput, options.referenceDate);
    if (preset) {
      return {
        fallbackRequired: false,
        fakta: preset,
        fromDemoPreset: true,
        maskedInput,
      };
    }
  }

  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY?.trim();
  if (!options.client && !apiKey) {
    return {
      fallbackRequired: true,
      reason: "missing_api_key",
      maskedInput,
    };
  }

  const client = options.client ?? createDefaultGeminiClient(apiKey as string);
  const model =
    options.model ?? process.env.GEMINI_MODEL?.trim() ?? DEFAULT_GEMINI_MODEL;
  const timeoutMs = options.timeoutMs ?? DEFAULT_EXTRACT_TIMEOUT_MS;
  const todayIso = getTodayIsoWib(options.referenceDate);
  const systemInstruction = buildSystemInstruction(todayIso);

  let lastValidationError = "";

  // Maksimal 2 percobaan: percobaan awal + maksimal 1x retry saat validasi gagal
  for (let attempt = 0; attempt < 2; attempt++) {
    const promptInput =
      attempt === 0
        ? `Cerita warga (sudah disamarkan PII):\n${maskedInput}`
        : [
            `Cerita warga (sudah disamarkan PII):\n${maskedInput}`,
            `\nPercobaan sebelumnya gagal validasi skema Zod dengan error:\n${lastValidationError}`,
            "Perbaiki output JSON agar 100% sesuai FaktaSchema tanpa field tambahan.",
          ].join("\n");

    try {
      const response = await withTimeout(
        client.createInteraction({
          model,
          input: promptInput,
          system_instruction: systemInstruction,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: FAKTA_JSON_SCHEMA,
          },
        }),
        timeoutMs
      );

      const validation = parseAndValidateFakta(response.output_text);
      if (validation.ok) {
        return {
          fallbackRequired: false,
          fakta: validation.data,
          fromDemoPreset: false,
          maskedInput,
        };
      }

      lastValidationError = validation.errorSummary;
    } catch (error) {
      if (error instanceof TimeoutError) {
        return {
          fallbackRequired: true,
          reason: "timeout",
          maskedInput,
        };
      }

      return {
        fallbackRequired: true,
        reason: "api_error",
        maskedInput,
      };
    }
  }

  return {
    fallbackRequired: true,
    reason: "validation_failed",
    maskedInput,
  };
}
