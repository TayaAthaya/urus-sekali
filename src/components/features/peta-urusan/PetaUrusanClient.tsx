"use client";

import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import type { Fakta, PetaUrusan } from "@/lib/schemas";
import { ChecklistProgres } from "@/components/features/peta-urusan/ChecklistProgres";
import { DaftarBerkasSekaliJalan } from "@/components/features/peta-urusan/DaftarBerkasSekaliJalan";
import { RingkasanAtas } from "@/components/features/peta-urusan/RingkasanAtas";
import { TimelineBerurutan } from "@/components/features/peta-urusan/TimelineBerurutan";

interface RencanaApiResponse {
  token_akses: string;
  fakta: Fakta;
  petaUrusan: PetaUrusan;
  dibuat_pada: string;
}

type StatusMuat =
  | { kind: "loading" }
  | { kind: "not_found"; pesan: string }
  | { kind: "error"; pesan: string }
  | { kind: "ready"; data: RencanaApiResponse };

type TabAktif = "timeline" | "checklist";

function buatKunciStorage(token: string): string {
  return `urus-sekali:progres:${token}`;
}

function getHariIniIsoWib(): string {
  const sekarangWib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return sekarangWib.toISOString().slice(0, 10);
}

interface PetaUrusanClientProps {
  token: string;
}

export function PetaUrusanClient({ token }: PetaUrusanClientProps) {
  const [statusMuat, setStatusMuat] = useState<StatusMuat>({ kind: "loading" });
  const [tabAktif, setTabAktif] = useState<TabAktif>("timeline");
  const [selesaiById, setSelesaiById] = useState<Record<string, boolean>>({});
  const [tanggalHariIniIso, setTanggalHariIniIso] = useState<string | null>(
    null
  );
  const [muatUlangKey, setMuatUlangKey] = useState(0);

  // Set tanggal hari ini dan baca progres dari localStorage di dalam useEffect
  // agar tidak memicu hydration mismatch di Next.js 16 / React 19.
  useEffect(() => {
    setTanggalHariIniIso(getHariIniIsoWib());

    try {
      const tersimpan = window.localStorage.getItem(buatKunciStorage(token));
      if (!tersimpan) {
        setSelesaiById({});
        return;
      }
      const parsed: unknown = JSON.parse(tersimpan);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const petaValid: Record<string, boolean> = {};
        for (const [kunci, nilai] of Object.entries(parsed)) {
          if (typeof nilai === "boolean") {
            petaValid[kunci] = nilai;
          }
        }
        setSelesaiById(petaValid);
      }
    } catch {
      setSelesaiById({});
    }
  }, [token]);

  useEffect(() => {
    let dibatalkan = false;

    async function muatRencana() {
      setStatusMuat({ kind: "loading" });

      try {
        const response = await fetch(
          `/api/rencana/${encodeURIComponent(token)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        if (dibatalkan) {
          return;
        }

        if (response.status === 404 || response.status === 400) {
          const body = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          setStatusMuat({
            kind: "not_found",
            pesan:
              body.error ??
              "Tautan Peta Urusan tidak ditemukan atau sudah tidak berlaku.",
          });
          return;
        }

        if (!response.ok) {
          const body = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          setStatusMuat({
            kind: "error",
            pesan:
              body.error ??
              "Gagal mengambil data Peta Urusan. Silakan coba muat ulang.",
          });
          return;
        }

        const data = (await response.json()) as RencanaApiResponse;
        if (!dibatalkan) {
          setStatusMuat({ kind: "ready", data });
        }
      } catch {
        if (!dibatalkan) {
          setStatusMuat({
            kind: "error",
            pesan:
              "Koneksi terputus saat mengambil Peta Urusan. Periksa internet Anda lalu coba muat ulang.",
          });
        }
      }
    }

    void muatRencana();

    return () => {
      dibatalkan = true;
    };
  }, [token, muatUlangKey]);

  const handleToggleSelesai = useCallback(
    (prosedurId: string) => {
      setSelesaiById((sebelum) => {
        const berikutnya: Record<string, boolean> = {
          ...sebelum,
          [prosedurId]: !sebelum[prosedurId],
        };
        try {
          window.localStorage.setItem(
            buatKunciStorage(token),
            JSON.stringify(berikutnya)
          );
        } catch {
          // Abaikan bila mode privat browser membatasi localStorage
        }
        return berikutnya;
      });
    },
    [token]
  );

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setTabAktif((sebelum) =>
        sebelum === "timeline" ? "checklist" : "timeline"
      );
    }
  }

  if (statusMuat.kind === "loading") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="space-y-5"
      >
        <div className="surface-card rounded-lg p-6">
          <p className="text-base font-semibold text-[#111827]">
            Memuat Peta Urusan Anda...
          </p>
          <p className="mt-1 text-sm text-[#4b5563]">
            Sedang mengambil urutan langkah, daftar berkas, dan alamat kantor
            Kota Malang.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="h-20 rounded-md bg-[#eceff4]" />
            <div className="h-20 rounded-md bg-[#eceff4]" />
            <div className="h-20 rounded-md bg-[#eceff4]" />
          </div>
        </div>
        <div className="surface-card h-44 rounded-lg p-6">
          <div className="h-5 w-48 rounded bg-[#eceff4]" />
          <div className="mt-3 h-4 w-full max-w-md rounded bg-[#eceff4]" />
          <div className="mt-2 h-4 w-full max-w-sm rounded bg-[#eceff4]" />
        </div>
      </div>
    );
  }

  if (statusMuat.kind === "not_found") {
    return (
      <section className="surface-card space-y-4 rounded-lg p-6">
        <h1 className="text-xl font-semibold text-[#111827]">
          Peta Urusan tidak ditemukan
        </h1>
        <p className="text-base leading-relaxed text-[#374151]">
          {statusMuat.pesan} Pastikan tautan yang Anda buka sudah lengkap, atau
          buat Peta Urusan baru dari beranda.
        </p>
        <div className="pt-1">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#1d4ed8] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            Buat Peta Urusan Baru
          </Link>
        </div>
      </section>
    );
  }

  if (statusMuat.kind === "error") {
    return (
      <section role="alert" className="surface-card space-y-4 rounded-lg p-6">
        <h1 className="text-xl font-semibold text-[#111827]">
          Gagal memuat Peta Urusan
        </h1>
        <p className="text-base leading-relaxed text-[#b91c1c]">
          {statusMuat.pesan}
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setMuatUlangKey((k) => k + 1)}
            className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#1d4ed8] px-5 py-3 text-base font-semibold text-white hover:bg-[#1e40af]"
          >
            Coba Muat Ulang
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-md border border-[#64748b] bg-white px-5 py-3 text-base font-medium text-[#111827] hover:bg-[#eceff4]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    );
  }

  const { fakta, petaUrusan, dibuat_pada } = statusMuat.data;
  const jumlahSelesai = petaUrusan.langkah.filter(
    (item) => selesaiById[item.prosedur_id]
  ).length;

  return (
    <div className="space-y-6">
      <RingkasanAtas
        fakta={fakta}
        ringkasan={petaUrusan.ringkasan}
        dibuatPada={dibuat_pada}
        tanggalHariIniIso={tanggalHariIniIso}
      />

      <DaftarBerkasSekaliJalan
        berkasList={petaUrusan.ringkasan.berkas_sekali_jalan}
      />

      <div className="space-y-5">
        <div
          role="tablist"
          aria-label="Pilihan tampilan Peta Urusan"
          className="grid grid-cols-2 gap-2 rounded-lg border border-[#111827]/12 bg-white p-1.5"
        >
          <button
            id="tab-timeline"
            type="button"
            role="tab"
            aria-selected={tabAktif === "timeline"}
            aria-controls="panel-timeline"
            onClick={() => setTabAktif("timeline")}
            onKeyDown={handleTabKeyDown}
            className={
              tabAktif === "timeline"
                ? "min-h-12 rounded-md bg-[#1d4ed8] px-3 py-2.5 text-sm font-semibold text-white sm:text-base"
                : "min-h-12 rounded-md bg-transparent px-3 py-2.5 text-sm font-medium text-[#374151] hover:bg-[#eceff4] hover:text-[#111827] sm:text-base"
            }
          >
            Timeline Berurutan
          </button>
          <button
            id="tab-checklist"
            type="button"
            role="tab"
            aria-selected={tabAktif === "checklist"}
            aria-controls="panel-checklist"
            onClick={() => setTabAktif("checklist")}
            onKeyDown={handleTabKeyDown}
            className={
              tabAktif === "checklist"
                ? "min-h-12 rounded-md bg-[#1d4ed8] px-3 py-2.5 text-sm font-semibold text-white sm:text-base"
                : "min-h-12 rounded-md bg-transparent px-3 py-2.5 text-sm font-medium text-[#374151] hover:bg-[#eceff4] hover:text-[#111827] sm:text-base"
            }
          >
            Checklist Progres ({jumlahSelesai}/{petaUrusan.langkah.length})
          </button>
        </div>

        <div
          id="panel-timeline"
          role="tabpanel"
          aria-labelledby="tab-timeline"
          hidden={tabAktif !== "timeline"}
        >
          {tabAktif === "timeline" ? (
            <TimelineBerurutan
              langkahList={petaUrusan.langkah}
              selesaiById={selesaiById}
              onToggleSelesai={handleToggleSelesai}
              tanggalHariIniIso={tanggalHariIniIso}
            />
          ) : null}
        </div>

        <div
          id="panel-checklist"
          role="tabpanel"
          aria-labelledby="tab-checklist"
          hidden={tabAktif !== "checklist"}
        >
          {tabAktif === "checklist" ? (
            <ChecklistProgres
              langkahList={petaUrusan.langkah}
              selesaiById={selesaiById}
              onToggleSelesai={handleToggleSelesai}
              tanggalHariIniIso={tanggalHariIniIso}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
