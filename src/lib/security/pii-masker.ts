// src/lib/security/pii-masker.ts

/**
 * Menyamarkan nomor identitas sensitif (NIK 16 digit, nomor telepon Indonesia,
 * nomor rekening/BPJS 10-15 digit, dan email) sebelum teks dikirim ke LLM.
 * Urutan regex penting: nomor telepon 08xx/628xx dicocokkan sebelum pola 10-15 digit umum.
 */
export function samarkanPII(teksMentah: string): string {
  return teksMentah
    // 1. Samarkan NIK / Nomor KK (16 digit angka berurutan)
    .replace(/\b\d{16}\b/g, '[NIK_DISAMARKAN]')
    // 2. Samarkan nomor telepon Indonesia (+62, 62, atau 08 diikuti 8-12 digit)
    .replace(/(?:\+62|62|0)8[1-9][0-9]{7,11}\b/g, '[TELEPON_DISAMARKAN]')
    // 3. Samarkan nomor rekening / nomor kepesertaan panjang (10-15 digit)
    .replace(/\b\d{10,15}\b/g, '[NOMOR_DISAMARKAN]')
    // 4. Samarkan alamat email jika ada
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[EMAIL_DISAMARKAN]');
}

export function deteksiPII(teksMentah: string): {
  mengandungPII: boolean;
  jenisTerdeteksi: string[];
} {
  const jenis: string[] = [];
  if (/\b\d{16}\b/.test(teksMentah)) jenis.push('NIK/No. KK (16 digit)');
  if (/(?:\+62|62|0)8[1-9][0-9]{7,11}\b/.test(teksMentah)) jenis.push('Nomor Telepon');
  if (/\b\d{10,15}\b/.test(teksMentah)) jenis.push('Nomor Rekening/Kepesertaan');
  if (/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(teksMentah)) jenis.push('Alamat Email');
  return {
    mengandungPII: jenis.length > 0,
    jenisTerdeteksi: jenis,
  };
}
