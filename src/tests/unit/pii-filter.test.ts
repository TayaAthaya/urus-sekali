import { describe, expect, it } from "vitest";
import { maskPII } from "@/lib/ai/pii-filter";

describe("maskPII", () => {
  it("mengembalikan string kosong bila input kosong", () => {
    expect(maskPII("")).toBe("");
  });

  it("menyamarkan NIK 16 digit berurutan maupun berformat spasi/strip", () => {
    const input =
      "NIK ayah saya 3573011205600001 dan NIK ibu 3573-0145-0865-0002.";
    const masked = maskPII(input);

    expect(masked).not.toContain("3573011205600001");
    expect(masked).not.toContain("3573-0145-0865-0002");
    expect(masked).toBe(
      "NIK ayah saya [NIK_TERSENSOR] dan NIK ibu [NIK_TERSENSOR]."
    );
  });

  it("menyamarkan nomor KK 16 digit", () => {
    const input = "Nomor KK keluarga kami adalah 3573010101010009.";
    const masked = maskPII(input);

    expect(masked).not.toContain("3573010101010009");
    expect(masked).toContain("[NO_KK_TERSENSOR]");
  });

  it("menyamarkan nomor HP Indonesia format 08..., +628..., dan 628...", () => {
    const input =
      "Hubungi saya di 081234567890, WhatsApp +62 813-9988-7766, atau 6285712345678.";
    const masked = maskPII(input);

    expect(masked).not.toContain("081234567890");
    expect(masked).not.toContain("813-9988-7766");
    expect(masked).not.toContain("6285712345678");
    expect(masked).toBe(
      "Hubungi saya di [NO_HP_TERSENSOR], WhatsApp [NO_HP_TERSENSOR], atau [NO_HP_TERSENSOR]."
    );
  });

  it("menyamarkan email pengguna", () => {
    const input = "Kirim salinan ke budi.santoso99@gmail.com atau anak@malang.go.id.";
    const masked = maskPII(input);

    expect(masked).not.toContain("budi.santoso99@gmail.com");
    expect(masked).not.toContain("anak@malang.go.id");
    expect(masked).toBe(
      "Kirim salinan ke [EMAIL_TERSENSOR] atau [EMAIL_TERSENSOR]."
    );
  });

  it("menyamarkan nomor rekening bank dengan atau tanpa label", () => {
    const input =
      "No. rekening BRI 0051-01-123456-50-1 dan nomor rek: 1234567890.";
    const masked = maskPII(input);

    expect(masked).not.toContain("0051-01-123456-50-1");
    expect(masked).not.toContain("1234567890");
    expect(masked).toContain("[REKENING_TERSENSOR]");
  });

  it("menjaga informasi non-PII (tanggal, kode pos, umur, dan konteks lokasi) tetap utuh", () => {
    const input =
      "Ayah saya usia 68 tahun meninggal tanggal 2026-12-05 di Kecamatan Lowokwaru, kode pos 65141.";
    const masked = maskPII(input);

    expect(masked).toBe(input);
  });
});
