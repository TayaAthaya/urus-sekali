import type { Metadata } from "next";
import { PenafianPrivasi } from "@/components/features/intake/PenafianPrivasi";
import { PetaUrusanClient } from "@/components/features/peta-urusan/PetaUrusanClient";
import { SiteHeader } from "@/components/ui/SiteHeader";

export const metadata: Metadata = {
  title: "Peta Urusan Anda | UrusSekali Kota Malang",
  description:
    "Urutan langkah pengurusan administrasi publik, daftar berkas sekali jalan, tenggat waktu, dan lokasi kantor layanan di Kota Malang.",
};

interface RencanaPageProps {
  params: Promise<{ token: string }>;
}

export default async function RencanaPage({ params }: RencanaPageProps) {
  const { token } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader tampilkanMulaiBaru />
      <main
        id="konten-utama"
        className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 sm:py-10"
      >
        <PetaUrusanClient token={token} />
      </main>
      <PenafianPrivasi />
    </div>
  );
}
