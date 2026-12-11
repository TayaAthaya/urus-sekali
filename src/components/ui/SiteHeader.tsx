import Link from "next/link";

interface SiteHeaderProps {
  tampilkanMulaiBaru?: boolean;
}

export function SiteHeader({ tampilkanMulaiBaru = false }: SiteHeaderProps) {
  return (
    <header className="border-b border-[#111827]/12 bg-white">
      <div className="mx-auto flex min-h-14 w-full max-w-3xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight text-[#111827] hover:text-[#1d4ed8]"
          >
            UrusSekali
          </Link>
          <span className="text-sm text-[#4b5563]">
            Panduan Warga Kota Malang
          </span>
        </div>

        {tampilkanMulaiBaru ? (
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center rounded-md border border-[#64748b] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#eceff4] active:bg-[#e2e8f0]"
          >
            Mulai Baru
          </Link>
        ) : null}
      </div>
    </header>
  );
}
