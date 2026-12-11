/**
 * Filter PII (UU PDP) untuk menyamarkan data identitas pribadi sebelum teks
 * dikirim ke layanan LLM eksternal maupun dicatat ke log.
 */

const EMAIL_REGEX =
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

// Nomor KK dengan konteks eksplisit (16 digit, opsional pemisah spasi atau '-')
const KK_KONTEKS_REGEX =
  /\b((?:no\.?|nomor)\s*kk|kartu\s*keluarga)\b([^.\n]{0,40}?)\d{4}(?:[\s-]?\d{4}){3}\b/gi;

// NIK / nomor identitas 16 digit (berurutan atau terkelompok 4-4-4-4)
const NIK_16_DIGIT_REGEX =
  /(?<!\d)\d{4}(?:[\s-]?\d{4}){3}(?!\d)/g;

// Nomor HP Indonesia: +628..., 628..., atau 08... (total 9-14 digit, boleh ada spasi/'-')
const NO_HP_ID_REGEX =
  /(?<![\d+])(?:\+?62[\s-]?|0)8\d(?:[\s-]?\d){7,11}(?!\d)/g;

// Nomor rekening dengan konteks kata kunci rekening/bank (8-16 digit)
const REKENING_KONTEKS_REGEX =
  /\b((?:no\.?|nomor)\s*rek(?:ening)?|rekening(?:\s+(?:bank|bca|bni|bri|mandiri|bsi|btn|cimb|permata|danamon))?|bank\s+(?:bca|bni|bri|mandiri|bsi|btn|cimb|permata|danamon))\s*(?:[:=]|\badalah\b|\bnomor\b)?\s*\d(?:[\s-]?\d){7,15}\b/gi;

// Fallback deret 10-15 digit murni (umumnya nomor rekening tanpa label, bukan tahun/kodepos/tanggal)
const REKENING_DIGIT_PANJANG_REGEX = /(?<!\d)\d{10,15}(?!\d)/g;

/**
 * Menyamarkan PII (email, nomor KK, NIK 16 digit, nomor HP Indonesia,
 * dan nomor rekening bank) secara deterministik dan murni.
 */
export function maskPII(text: string): string {
  if (!text) {
    return "";
  }

  let hasil = text;

  // 1. Email terlebih dahulu agar angka di alamat email tidak salah dikenali
  hasil = hasil.replace(EMAIL_REGEX, "[EMAIL_TERSENSOR]");

  // 2. Nomor KK (dengan konteks) lalu NIK / identitas 16 digit
  hasil = hasil.replace(
    KK_KONTEKS_REGEX,
    (_match, label: string, middle: string) =>
      `${label}${middle}[NO_KK_TERSENSOR]`
  );
  hasil = hasil.replace(NIK_16_DIGIT_REGEX, "[NIK_TERSENSOR]");

  // 3. Nomor HP Indonesia (08..., +628..., 628...)
  hasil = hasil.replace(NO_HP_ID_REGEX, "[NO_HP_TERSENSOR]");

  // 4. Nomor rekening bank (dengan konteks maupun deret 10-15 digit)
  hasil = hasil.replace(
    REKENING_KONTEKS_REGEX,
    (_match, label: string) => `${label} [REKENING_TERSENSOR]`
  );
  hasil = hasil.replace(REKENING_DIGIT_PANJANG_REGEX, "[REKENING_TERSENSOR]");

  return hasil;
}
