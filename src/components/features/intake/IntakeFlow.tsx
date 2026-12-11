"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Fakta, PeristiwaId } from "@/lib/schemas";
import type { PertanyaanKlarifikasi } from "@/lib/rule-engine/types";
import { CeritaForm } from "@/components/features/intake/CeritaForm";
import { PintasanPeristiwa } from "@/components/features/intake/PintasanPeristiwa";
import { FormulirCadangan } from "@/components/features/klarifikasi/FormulirCadangan";
import { KonfirmasiFaktaChips } from "@/components/features/klarifikasi/KonfirmasiFaktaChips";
import { PertanyaanKlarifikasiList } from "@/components/features/klarifikasi/PertanyaanKlarifikasiList";
import { buatFaktaKosong } from "@/components/features/klarifikasi/opsi-fakta";

type TahapAlur = "beranda" | "klarifikasi" | "cadangan";

interface IntakeApiResponse {
  fakta: Fakta | null;
  pertanyaanKlarifikasi: PertanyaanKlarifikasi[];
  fallbackRequired: boolean;
  reason?: string;
  error?: string;
}

interface PetaUrusanApiResponse {
  token_akses?: string;
  error?: string;
}

export function IntakeFlow() {
  const router = useRouter();

  const [tahap, setTahap] = useState<TahapAlur>("beranda");
  const [cerita, setCerita] = useState("");
  const [fakta, setFakta] = useState<Fakta>(() => buatFaktaKosong("kematian"));
  const [pertanyaanList, setPertanyaanList] = useState<PertanyaanKlarifikasi[]>(
    []
  );
  const [dariFallbackApi, setDariFallbackApi] = useState(false);

  const [sedangIntake, setSedangIntake] = useState(false);
  const [sedangMenyusun, setSedangMenyusun] = useState(false);
  const [errorIntake, setErrorIntake] = useState<string | null>(null);
  const [errorSusun, setErrorSusun] = useState<string | null>(null);

  async function handleKirimCerita() {
    const teksBersih = cerita.trim();
    if (teksBersih.length < 5) {
      setErrorIntake(
        "Tuliskan cerita minimal 5 karakter, atau pilih salah satu tombol contoh cerita di bawah."
      );
      return;
    }

    if (teksBersih.length > 2000) {
      setErrorIntake("Cerita terlalu panjang. Maksimal 2000 karakter.");
      return;
    }

    setErrorIntake(null);
    setErrorSusun(null);
    setSedangIntake(true);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cerita: teksBersih }),
      });

      const data = (await response.json()) as IntakeApiResponse;

      if (!response.ok) {
        setErrorIntake(
          data.error ?? "Gagal memproses cerita. Silakan coba lagi."
        );
        return;
      }

      if (data.fallbackRequired || !data.fakta) {
        setFakta(buatFaktaKosong("kematian"));
        setPertanyaanList([]);
        setDariFallbackApi(true);
        setTahap("cadangan");
        return;
      }

      setFakta(data.fakta);
      setPertanyaanList(data.pertanyaanKlarifikasi ?? []);
      setDariFallbackApi(false);
      setTahap("klarifikasi");
    } catch {
      setErrorIntake(
        "Koneksi terputus saat memeriksa cerita. Anda bisa coba lagi atau pilih peristiwa langsung di bawah."
      );
    } finally {
      setSedangIntake(false);
    }
  }

  function handlePilihPintasan(peristiwa: PeristiwaId) {
    setErrorIntake(null);
    setErrorSusun(null);
    setFakta(buatFaktaKosong(peristiwa));
    setPertanyaanList([]);
    setDariFallbackApi(false);
    setTahap("cadangan");
  }

  async function handleSusunPeta() {
    setErrorSusun(null);
    setSedangMenyusun(true);

    try {
      const response = await fetch("/api/peta-urusan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fakta }),
      });

      const data = (await response.json()) as PetaUrusanApiResponse;

      if (!response.ok || !data.token_akses) {
        setErrorSusun(
          data.error ??
            "Gagal menyusun Peta Urusan. Periksa kembali pilihan Anda lalu coba lagi."
        );
        return;
      }

      router.push(`/rencana/${data.token_akses}`);
    } catch {
      setErrorSusun(
        "Koneksi terputus saat menyusun Peta Urusan. Silakan tekan tombol Susun Peta Urusan sekali lagi."
      );
    } finally {
      setSedangMenyusun(false);
    }
  }

  if (tahap === "klarifikasi") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#1e40af]">
              Langkah 2 dari 2 sebelum Peta Urusan
            </p>
            <h1 className="mt-1 text-[clamp(1.5rem,3.5vw,2rem)] font-semibold leading-tight text-[#111827]">
              Konfirmasi fakta dan jawab klarifikasi
            </h1>
          </div>
          <button
            type="button"
            disabled={sedangMenyusun}
            onClick={() => {
              setErrorSusun(null);
              setTahap("beranda");
            }}
            className="min-h-11 rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#eceff4] disabled:opacity-60"
          >
            Ubah Cerita
          </button>
        </div>

        <KonfirmasiFaktaChips
          fakta={fakta}
          onChangeFakta={setFakta}
          disabled={sedangMenyusun}
        />

        <PertanyaanKlarifikasiList
          pertanyaanList={pertanyaanList}
          fakta={fakta}
          onChangeFakta={setFakta}
          disabled={sedangMenyusun}
        />

        {errorSusun ? (
          <div
            role="alert"
            className="rounded-md border border-[#b91c1c]/30 bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#b91c1c]"
          >
            {errorSusun}
          </div>
        ) : null}

        <div className="surface-card flex flex-col gap-3 rounded-lg p-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={sedangMenyusun}
            onClick={handleSusunPeta}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#1d4ed8] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#1e40af] active:bg-[#1e3a8a] disabled:bg-[#64748b] sm:w-auto"
          >
            {sedangMenyusun ? "Menyusun Peta Urusan..." : "Susun Peta Urusan"}
          </button>
          <p className="text-sm text-[#4b5563]">
            Urutan langkah dan batas waktu disusun otomatis dari aturan resmi
            Kota Malang.
          </p>
        </div>
      </div>
    );
  }

  if (tahap === "cadangan") {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-[#1e40af]">
            Pengisian terstruktur Kota Malang
          </p>
          <h1 className="mt-1 text-[clamp(1.5rem,3.5vw,2rem)] font-semibold leading-tight text-[#111827]">
            Susun Peta Urusan dari pilihan singkat
          </h1>
        </div>

        <FormulirCadangan
          fakta={fakta}
          onChangeFakta={setFakta}
          onSubmit={handleSusunPeta}
          onKembali={() => {
            setErrorSusun(null);
            setTahap("beranda");
          }}
          sedangMenyusun={sedangMenyusun}
          dariFallbackApi={dariFallbackApi}
          pesanError={errorSusun}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2.5">
        <h1 className="text-[clamp(1.5rem,3.5vw,2rem)] font-semibold leading-tight text-[#111827]">
          Ceritakan situasi Anda sekali, dapatkan urutan urusan Kota Malang
        </h1>
        <p className="text-base leading-relaxed text-[#374151]">
          Tahu dokumen apa yang harus diurus lebih dulu, berkas apa yang dibawa
          per kantor, batas waktu resmi, dan alamat kantor layanan di Kota
          Malang.
        </p>
      </div>

      <CeritaForm
        cerita={cerita}
        onCeritaChange={(nilai) => {
          setCerita(nilai);
          if (errorIntake) {
            setErrorIntake(null);
          }
        }}
        onSubmit={handleKirimCerita}
        sedangMemproses={sedangIntake}
        pesanError={errorIntake}
      />

      <PintasanPeristiwa
        onPilihPeristiwa={handlePilihPintasan}
        disabled={sedangIntake}
      />
    </div>
  );
}
