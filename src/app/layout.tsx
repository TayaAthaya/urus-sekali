import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { MotionProvider } from '@/components/ui/MotionPrimitives';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'UrusSekali — Peta Urusan Administrasi Publik Kota Malang',
  description:
    'Ceritakan situasi hidup Anda satu kali dan dapatkan Peta Urusan berurutan beserta syarat dokumen, tenggat resmi, lokasi kantor Kota Malang, dan draf surat.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#f4f7fc] text-[#111827] antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
