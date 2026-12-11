import { IntakeFlow } from "@/components/features/intake/IntakeFlow";
import { PenafianPrivasi } from "@/components/features/intake/PenafianPrivasi";
import { SiteHeader } from "@/components/ui/SiteHeader";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main
        id="konten-utama"
        className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-6 sm:py-10"
      >
        <IntakeFlow />
      </main>
      <PenafianPrivasi />
    </div>
  );
}
