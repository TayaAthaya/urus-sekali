'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Flag,
  FolderCheck,
  HelpCircle,
  MapPin,
  Printer,
  Send,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import {
  INSTANSI_LIST,
  PERISTIWA_LIST,
  SUMBER_RESMI,
} from '@/data/kota-malang-kb';
import { TEMPLATE_SURAT_LIST } from '@/data/templates-surat';
import { unduhKalenderICS } from '@/lib/calendar-ics';
import {
  RencanaTersimpan,
  tambahLaporanPerubahan,
  toggleDokumenTercentang,
  toggleLangkahSelesai,
} from '@/lib/storage/rencana-store';
import {
  formatSisaHariLabel,
  formatTanggalIndonesia,
  hitungSisaHari,
} from '@/lib/utils/format';

interface PetaUrusanViewProps {
  rencanaAwal: RencanaTersimpan;
}

interface PesanChatLangkah {
  peran: 'warga' | 'asisten';
  teks: string;
}

export function PetaUrusanView({ rencanaAwal }: PetaUrusanViewProps) {
  const [rencana, setRencana] = useState<RencanaTersimpan>(rencanaAwal);
  const [modeUrutan, setModeUrutan] = useState<'dag' | 'prioritas'>('dag');
  const [tabTampilan, setTabTampilan] = useState<'langkah' | 'berkas'>('langkah');
  const [selectedProcId, setSelectedProcId] = useState<string>(
    rencanaAwal.hasilPeta.langkah[0]?.prosedur.id ?? ''
  );

  // State F4 Chat per Langkah
  const [chatTerbuka, setChatTerbuka] = useState(false);
  const [inputChat, setInputChat] = useState('');
  const [memuatChat, setMemuatChat] = useState(false);
  const [riwayatChat, setRiwayatChat] = useState<
    Record<string, PesanChatLangkah[]>
  >({});

  // State Laporan Perbedaan Syarat
  const [laporTerbuka, setLaporTerbuka] = useState(false);
  const [deskripsiLaporan, setDeskripsiLaporan] = useState('');
  const [sumberLaporan, setSumberLaporan] = useState('');
  const [statusKirimLaporan, setStatusKirimLaporan] = useState<string | null>(
    null
  );

  // State Aksesibilitas Text-to-Speech
  const [sedangMembacakan, setSedangMembacakan] = useState(false);
  const [ttsTersedia, setTtsTersedia] = useState(false);
  const [pesanTts, setPesanTts] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const ttsSessionRef = useRef(0);
  const ttsTimerRef = useRef<number | null>(null);
  const ttsFallbackTimerRef = useRef<number | null>(null);

  const bersihkanTimerTts = () => {
    if (ttsTimerRef.current !== null) {
      window.clearTimeout(ttsTimerRef.current);
      ttsTimerRef.current = null;
    }
    if (ttsFallbackTimerRef.current !== null) {
      window.clearTimeout(ttsFallbackTimerRef.current);
      ttsFallbackTimerRef.current = null;
    }
  };

  useEffect(() => {
    setTtsTersedia(
      typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof window.SpeechSynthesisUtterance !== 'undefined'
    );
  }, []);

  useEffect(() => {
    ttsSessionRef.current += 1;
    if (typeof window !== 'undefined') {
      bersihkanTimerTts();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
    utteranceRef.current = null;
    setSedangMembacakan(false);
    setPesanTts(null);
  }, [selectedProcId, tabTampilan]);

  useEffect(() => {
    return () => {
      ttsSessionRef.current += 1;
      if (typeof window !== 'undefined') {
        bersihkanTimerTts();
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      }
      utteranceRef.current = null;
    };
  }, []);

  const infoPeristiwa = PERISTIWA_LIST.find(
    (p) => p.id === rencana.inputRencana.peristiwa_id
  );

  const langkahDitampilkan = useMemo(() => {
    const salinan = [...rencana.hasilPeta.langkah];
    if (modeUrutan === 'prioritas') {
      salinan.sort((a, b) => {
        const ta =
          a.prosedur.tenggat_hari_dari_kejadian ?? Number.MAX_SAFE_INTEGER;
        const tb =
          b.prosedur.tenggat_hari_dari_kejadian ?? Number.MAX_SAFE_INTEGER;
        if (ta !== tb) return ta - tb;
        return a.urutan - b.urutan;
      });
    }
    return salinan;
  }, [rencana.hasilPeta.langkah, modeUrutan]);

  const langkahAktif =
    langkahDitampilkan.find((l) => l.prosedur.id === selectedProcId) ??
    langkahDitampilkan[0];

  const instansiAktif = langkahAktif
    ? INSTANSI_LIST.find((i) => i.id === langkahAktif.prosedur.instansi_id)
    : undefined;

  const totalLangkah = rencana.hasilPeta.langkah.length;
  const jumlahSelesai = rencana.hasilPeta.langkah.filter((l) =>
    rencana.langkahSelesaiIds.includes(l.prosedur.id)
  ).length;
  const persenSelesai =
    totalLangkah > 0 ? Math.round((jumlahSelesai / totalLangkah) * 100) : 0;

  const langkahBerikutnya = rencana.hasilPeta.langkah.find(
    (l) => !rencana.langkahSelesaiIds.includes(l.prosedur.id)
  );

  const handleToggleSelesai = (prosedurId: string) => {
    const updated = toggleLangkahSelesai(rencana.id, prosedurId);
    if (updated) setRencana(updated);
  };

  const handleToggleDokumen = (prosedurId: string, dokumenId: string) => {
    const updated = toggleDokumenTercentang(rencana.id, prosedurId, dokumenId);
    if (updated) setRencana(updated);
  };

  const handleKirimChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!langkahAktif || !inputChat.trim() || memuatChat) return;
    const pertanyaan = inputChat.trim();
    const procId = langkahAktif.prosedur.id;
    setInputChat('');
    setMemuatChat(true);

    setRiwayatChat((prev) => ({
      ...prev,
      [procId]: [...(prev[procId] ?? []), { peran: 'warga', teks: pertanyaan }],
    }));

    try {
      const res = await fetch('/api/step-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prosedurId: procId, pertanyaan }),
      });
      const data = await res.json();
      setRiwayatChat((prev) => ({
        ...prev,
        [procId]: [
          ...(prev[procId] ?? []),
          {
            peran: 'asisten',
            teks:
              data.jawaban ??
              'Maaf, informasi langkah tersebut belum tersedia saat ini.',
          },
        ],
      }));
    } catch {
      setRiwayatChat((prev) => ({
        ...prev,
        [procId]: [
          ...(prev[procId] ?? []),
          {
            peran: 'asisten',
            teks: 'Koneksi ke server terganggu. Silakan periksa detail dokumen resmi pada panel di atas.',
          },
        ],
      }));
    } finally {
      setMemuatChat(false);
    }
  };

  const handleKirimLaporan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!langkahAktif || deskripsiLaporan.trim().length < 10) return;
    try {
      const res = await fetch('/api/laporan-perubahan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prosedurId: langkahAktif.prosedur.id,
          prosedurNama: langkahAktif.prosedur.nama,
          deskripsiPerbedaan: deskripsiLaporan,
          sumberInformasi: sumberLaporan || undefined,
        }),
      });
      const data = await res.json();
      if (data.berhasil && data.laporan) {
        tambahLaporanPerubahan(data.laporan);
        setStatusKirimLaporan(data.pesan);
        setDeskripsiLaporan('');
        setSumberLaporan('');
      } else {
        setStatusKirimLaporan(data.error ?? 'Gagal mengirim laporan.');
      }
    } catch {
      setStatusKirimLaporan('Gagal terhubung ke server.');
    }
  };

  const handleCetakPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleUnduhKalender = () => {
    unduhKalenderICS(rencana.hasilPeta);
  };

  const handleToggleBacakan = () => {
    if (!langkahAktif) {
      return;
    }

    if (
      !ttsTersedia ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      setPesanTts('Fitur pembacaan suara tidak didukung di browser ini.');
      return;
    }

    if (sedangMembacakan) {
      ttsSessionRef.current += 1;
      bersihkanTimerTts();
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
      setSedangMembacakan(false);
      setPesanTts(null);
      return;
    }

    const namaInstansi =
      instansiAktif?.nama ?? langkahAktif.prosedur.instansi_nama;
    const daftarDokumen =
      langkahAktif.prosedur.syarat_dokumen.length > 0
        ? langkahAktif.prosedur.syarat_dokumen
            .map((dok) => dok.nama)
            .join(', ')
        : 'tidak ada dokumen khusus';

    const naskah = [
      `Langkah ${langkahAktif.urutan}: ${langkahAktif.prosedur.nama}.`,
      `Instansi tujuan: ${namaInstansi}.`,
      `Estimasi waktu proses ${langkahAktif.prosedur.estimasi_hari} hari kerja, dengan biaya ${langkahAktif.prosedur.biaya}.`,
      `Dokumen yang dibutuhkan: ${daftarDokumen}.`,
    ].join(' ');

    const sesiId = ttsSessionRef.current + 1;
    ttsSessionRef.current = sesiId;
    bersihkanTimerTts();
    setPesanTts(null);

    const utterance = new window.SpeechSynthesisUtterance(naskah);
    utterance.lang = 'id-ID';
    utterance.rate = 0.98;

    const suaraIndonesia = window.speechSynthesis
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith('id'));
    if (suaraIndonesia) {
      utterance.voice = suaraIndonesia;
    }

    utterance.onstart = () => {
      if (ttsSessionRef.current === sesiId) {
        setSedangMembacakan(true);
      }
    };
    utterance.onend = () => {
      if (ttsSessionRef.current === sesiId) {
        bersihkanTimerTts();
        utteranceRef.current = null;
        setSedangMembacakan(false);
      }
    };
    utterance.onerror = () => {
      if (ttsSessionRef.current === sesiId) {
        bersihkanTimerTts();
        utteranceRef.current = null;
        setSedangMembacakan(false);
        setPesanTts('Suara tidak tersedia di perangkat atau browser ini.');
      }
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.cancel();
    setSedangMembacakan(true);

    ttsTimerRef.current = window.setTimeout(() => {
      if (ttsSessionRef.current !== sesiId) return;
      window.speechSynthesis.speak(utterance);

      ttsFallbackTimerRef.current = window.setTimeout(() => {
        if (ttsSessionRef.current !== sesiId) return;
        if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
          utteranceRef.current = null;
          setSedangMembacakan(false);
          setPesanTts('Suara tidak tersedia di perangkat atau browser ini.');
        }
      }, 800);
    }, 60);
  };

  const tanggalVerifikasiGlobal = useMemo(() => {
    const daftarTanggal = Object.values(SUMBER_RESMI)
      .map((s) => s.tanggal_verifikasi)
      .filter((t): t is string => Boolean(t))
      .sort((a, b) => b.localeCompare(a));
    return daftarTanggal[0] ?? null;
  }, []);

  const tanggalVerifikasiAktif = useMemo(() => {
    const daftarTanggalLangkah = (langkahAktif?.prosedur.sumber_resmi ?? [])
      .map((s) => s.tanggal_verifikasi)
      .filter((t): t is string => Boolean(t))
      .sort((a, b) => b.localeCompare(a));
    return daftarTanggalLangkah[0] ?? tanggalVerifikasiGlobal;
  }, [langkahAktif, tanggalVerifikasiGlobal]);

  const totalDokumenLangkah = langkahAktif?.prosedur.syarat_dokumen.length ?? 0;
  const dokumenSiapLangkah = langkahAktif
    ? langkahAktif.prosedur.syarat_dokumen.filter((dok) =>
        (rencana.dokumenTercentang[langkahAktif.prosedur.id] ?? []).includes(
          dok.id
        )
      ).length
    : 0;
  const persenDokumenLangkah =
    totalDokumenLangkah > 0
      ? Math.round((dokumenSiapLangkah / totalDokumenLangkah) * 100)
      : 0;

  const sisaHariAktif = langkahAktif
    ? hitungSisaHari(langkahAktif.tenggat_kalender)
    : null;

  const templateTerkait = langkahAktif?.prosedur.template_ids
    ? TEMPLATE_SURAT_LIST.filter((t) =>
        langkahAktif.prosedur.template_ids?.includes(t.id)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Header status rencana */}
      <div className="surface-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[rgba(17,24,39,0.08)] pb-5 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/app/riwayat"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4b5565] hover:text-[#111827] no-print"
              >
                <ArrowLeft size={15} strokeWidth={1.5} />
                Riwayat
              </Link>
              <span className="text-[#cbd5e1] no-print">/</span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#dcfce7] px-2.5 py-1 text-[12px] font-medium text-[#166534]">
                <CheckCircle2 size={14} strokeWidth={1.5} />
                Peta Urusan Siap
              </span>
              {rencana.inputRencana.kecamatan_malang && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#eceff4] px-2.5 py-1 text-[12px] font-medium text-[#4b5565]">
                  <MapPin size={13} strokeWidth={1.5} />
                  Kec. {rencana.inputRencana.kecamatan_malang}
                </span>
              )}
            </div>
            <h1 className="mt-2.5 text-[22px] font-medium tracking-[-0.02em] text-[#111827] sm:text-[26px]">
              {rencana.judul || infoPeristiwa?.nama || 'Peta Urusan Anda'}
            </h1>
            <p className="mt-1 max-w-3xl text-[14px] text-[#4b5565]">
              “{rencana.narasiTersamarkan}”
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center md:shrink-0 no-print">
            <Link
              href={`/app/buat?peristiwa=${rencana.inputRencana.peristiwa_id}`}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3.5 text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#f5f7fa]"
            >
              Ubah Cerita
            </Link>
            <button
              type="button"
              onClick={handleUnduhKalender}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3.5 text-[13px] font-medium text-[#111827] transition-colors duration-150 hover:bg-[#f5f7fa]"
            >
              <CalendarPlus size={15} strokeWidth={1.5} className="shrink-0" />
              Simpan ke Kalender (.ics)
            </button>
            <button
              type="button"
              onClick={handleCetakPdf}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af]"
            >
              <Printer size={15} strokeWidth={1.5} className="shrink-0" />
              Unduh PDF / Cetak
            </button>
          </div>
        </div>

        {/* Ringkasan metrik + Progress bar */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 rounded-xl bg-[#f5f7fa] p-4">
            <p className="text-[12px] text-[#6b7487]">Progres Penyelesaian</p>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <p className="font-mono-tabular text-[22px] font-medium text-[#111827]">
                {jumlahSelesai}/{totalLangkah} langkah
              </p>
              <span className="font-mono-tabular text-[13px] font-medium text-[#1d4ed8]">
                {persenSelesai}%
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
              <div
                className="h-full rounded-full bg-[#1d4ed8] transition-[width] duration-300"
                style={{ width: `${persenSelesai}%` }}
              />
            </div>
          </div>

          <div className="min-w-0 rounded-xl bg-[#f5f7fa] p-4">
            <p className="text-[12px] text-[#6b7487]">Estimasi Total Waktu</p>
            <p className="font-mono-tabular mt-1.5 text-[22px] font-medium text-[#111827]">
              {rencana.hasilPeta.estimasi_hari_total} hari kerja
            </p>
            <p className="mt-1 text-[12px] text-[#4b5565]">
              Tahap paralel dijalankan bersamaan
            </p>
          </div>

          <div className="min-w-0 rounded-xl bg-[#f5f7fa] p-4">
            <p className="text-[12px] text-[#6b7487]">Tenggat Terdekat</p>
            <p className="font-mono-tabular mt-1.5 text-[22px] font-medium text-[#111827]">
              {rencana.hasilPeta.tenggat_terdekat
                ? formatTanggalIndonesia(rencana.hasilPeta.tenggat_terdekat)
                : 'Fleksibel'}
            </p>
            <p className="mt-1 text-[12px] text-[#4b5565]">
              {rencana.inputRencana.tanggal_kejadian
                ? `Kejadian ${formatTanggalIndonesia(
                    rencana.inputRencana.tanggal_kejadian
                  )}`
                : 'Isi tanggal kejadian untuk kalender pasti'}
            </p>
          </div>

          <div className="min-w-0 rounded-xl bg-[#f5f7fa] p-4">
            <p className="text-[12px] text-[#6b7487]">Langkah Berikutnya</p>
            <p className="mt-1.5 truncate text-[15px] font-medium text-[#111827]">
              {langkahBerikutnya
                ? `${langkahBerikutnya.urutan}. ${langkahBerikutnya.prosedur.nama}`
                : 'Semua langkah selesai'}
            </p>
            <p className="mt-1 text-[12px] text-[#4b5565]">
              {langkahBerikutnya
                ? langkahBerikutnya.prosedur.instansi_nama
                : 'Seluruh dokumen utama telah ditandai selesai'}
            </p>
          </div>
        </div>

        {/* Kontrol Mode Tampilan */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1 no-print">
          <div className="inline-flex max-w-full flex-wrap rounded-lg border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-1">
            <button
              type="button"
              onClick={() => setTabTampilan('langkah')}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                tabTampilan === 'langkah'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4b5565] hover:text-[#111827]'
              }`}
            >
              Peta Langkah ({totalLangkah})
            </button>
            <button
              type="button"
              onClick={() => setTabTampilan('berkas')}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                tabTampilan === 'berkas'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4b5565] hover:text-[#111827]'
              }`}
            >
              Berkas Sekali Jalan ({rencana.hasilPeta.berkas_sekali_jalan.length} Instansi)
            </button>
          </div>

          {tabTampilan === 'langkah' && (
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="text-[#6b7487]">Urutan:</span>
              <div className="inline-flex max-w-full flex-wrap rounded-lg border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-1">
                <button
                  type="button"
                  onClick={() => setModeUrutan('dag')}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-medium ${
                    modeUrutan === 'dag'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-[#4b5565]'
                  }`}
                >
                  Urutan Syarat
                </button>
                <button
                  type="button"
                  onClick={() => setModeUrutan('prioritas')}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-medium ${
                    modeUrutan === 'prioritas'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-[#4b5565]'
                  }`}
                >
                  Prioritas Tenggat
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mode 1: Peta Langkah Split View */}
      {tabTampilan === 'langkah' && (
        <div className="grid gap-6 lg:grid-cols-12 print:hidden">
          {/* Kolom kiri: Connected Route Rail */}
          <div className="min-w-0 space-y-4 lg:col-span-5">
            <div className="surface-card rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-[rgba(17,24,39,0.08)] pb-3">
                <h2 className="text-[15px] font-medium text-[#111827]">
                  Urutan Langkah Resmi
                </h2>
                <span className="font-mono-tabular text-[12px] text-[#6b7487]">
                  {totalLangkah} prosedur
                </span>
              </div>

              <div className="relative mt-4 space-y-2">
                {langkahDitampilkan.map((item, idx) => {
                  const selesai = rencana.langkahSelesaiIds.includes(
                    item.prosedur.id
                  );
                  const terpilih =
                    langkahAktif?.prosedur.id === item.prosedur.id;

                  return (
                    <div key={item.prosedur.id} className="relative">
                      {/* Garis penghubung rute antar langkah */}
                      {idx < langkahDitampilkan.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[21px] top-11 bottom-[-10px] w-[1.5px] bg-[#dbe4f3]"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProcId(item.prosedur.id);
                          setStatusKirimLaporan(null);
                        }}
                        className={`relative flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                          terpilih
                            ? 'border-[#1d4ed8] bg-[#eff4ff]/70'
                            : 'border-[rgba(17,24,39,0.08)] bg-white hover:bg-[#f5f7fa]'
                        }`}
                      >
                        <span
                          className={`font-mono-tabular relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-medium ${
                            selesai
                              ? 'bg-[#16a34a] text-white'
                              : terpilih
                                ? 'bg-[#1d4ed8] text-white'
                                : 'bg-[#eceff4] text-[#111827]'
                          }`}
                        >
                          {selesai ? (
                            <Check size={14} strokeWidth={2} />
                          ) : (
                            item.urutan
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono-tabular text-[11px] font-medium text-[#6b7487]">
                              Tahap {item.tahap_level}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {selesai ? (
                                <span className="rounded bg-[#dcfce7] px-2 py-0.5 text-[11px] font-medium text-[#166534]">
                                  Selesai
                                </span>
                              ) : item.kondisional ? (
                                <span className="rounded bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#92400e]">
                                  Kondisional
                                </span>
                              ) : item.prosedur.wajib === false ? (
                                <span className="rounded bg-[#eceff4] px-2 py-0.5 text-[11px] font-medium text-[#4b5565]">
                                  Opsional
                                </span>
                              ) : (
                                <span className="rounded bg-[#fee2e2] px-2 py-0.5 text-[11px] font-medium text-[#991b1b]">
                                  Wajib
                                </span>
                              )}
                            </div>
                          </div>

                          <p className="mt-1 text-[14px] font-medium text-[#111827]">
                            {item.prosedur.nama}
                          </p>
                          <p className="mt-0.5 truncate text-[12px] text-[#4b5565]">
                            {item.prosedur.instansi_nama}
                          </p>
                          <p className="font-mono-tabular mt-1.5 text-[11px] text-[#6b7487]">
                            Estimasi {item.prosedur.estimasi_hari} hari ·{' '}
                            {item.prosedur.biaya}
                          </p>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ringkasan Dokumen Awal */}
            <div className="surface-card rounded-2xl p-4 sm:p-5">
              <h3 className="text-[14px] font-medium text-[#111827]">
                Dokumen Utama yang Perlu Disiapkan Sejak Awal
              </h3>
              <ul className="mt-3 space-y-2">
                {rencana.hasilPeta.dokumen_utama.map((dok) => (
                  <li
                    key={dok.id}
                    className="flex items-start gap-2.5 text-[13px] text-[#4b5565]"
                  >
                    <FileText
                      size={15}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-[#1d4ed8]"
                    />
                    <span>
                      <strong className="font-medium text-[#111827]">
                        {dok.nama}
                      </strong>{' '}
                      ({dok.format_dokumen})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Kolom kanan: Detail Langkah Aktif */}
          <div className="min-w-0 lg:col-span-7">
            {langkahAktif && (
              <div className="surface-card rounded-2xl p-5 sm:p-6">
                {/* Header langkah */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[rgba(17,24,39,0.08)] pb-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular rounded-md bg-[#eff4ff] px-2.5 py-1 text-[12px] font-medium text-[#1d4ed8]">
                        Langkah {langkahAktif.urutan} dari {totalLangkah} · Tahap{' '}
                        {langkahAktif.tahap_level}
                      </span>
                      <span className="rounded-md bg-[#eceff4] px-2.5 py-1 text-[12px] font-medium text-[#4b5565]">
                        Kanal:{' '}
                        {langkahAktif.prosedur.kanal === 'hybrid'
                          ? 'Daring & Tatap Muka'
                          : langkahAktif.prosedur.kanal === 'online'
                            ? 'Daring'
                            : 'Tatap Muka'}
                      </span>
                      {tanggalVerifikasiAktif && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] px-2.5 py-1 text-[12px] font-medium text-[#4b5565]">
                          <ShieldCheck
                            size={13}
                            strokeWidth={1.5}
                            className="text-[#16a34a]"
                          />
                          Terakhir diverifikasi:{' '}
                          {formatTanggalIndonesia(tanggalVerifikasiAktif)}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2.5 text-[20px] font-medium tracking-[-0.01em] text-[#111827] sm:text-[22px]">
                      {langkahAktif.prosedur.nama}
                    </h2>
                    <p className="mt-1 text-[14px] leading-relaxed text-[#4b5565]">
                      {langkahAktif.prosedur.ringkasan}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 no-print">
                    <button
                      type="button"
                      onClick={handleToggleBacakan}
                      disabled={!ttsTersedia}
                      title={
                        ttsTersedia
                          ? sedangMembacakan
                            ? 'Hentikan pembacaan suara'
                            : 'Bacakan panduan langkah ini'
                          : 'Browser tidak mendukung pembacaan suara'
                      }
                      className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-[13px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
                        sedangMembacakan
                          ? 'border-[#b45309] bg-[#fffbeb] text-[#92400e] hover:bg-[#fef3c7]'
                          : 'border-[rgba(17,24,39,0.12)] bg-white text-[#111827] hover:bg-[#f5f7fa]'
                      }`}
                    >
                      {sedangMembacakan ? (
                        <Square size={14} strokeWidth={1.75} />
                      ) : (
                        <Volume2 size={15} strokeWidth={1.5} />
                      )}
                      {sedangMembacakan ? 'Hentikan' : 'Bacakan'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleToggleSelesai(langkahAktif.prosedur.id)
                      }
                      className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-4 text-[13px] font-medium transition-colors duration-150 ${
                        rencana.langkahSelesaiIds.includes(
                          langkahAktif.prosedur.id
                        )
                          ? 'bg-[#16a34a] text-white hover:bg-[#15803d]'
                          : 'bg-[#1d4ed8] text-white hover:bg-[#1e40af]'
                      }`}
                    >
                      <Check size={16} strokeWidth={1.5} />
                      {rencana.langkahSelesaiIds.includes(
                        langkahAktif.prosedur.id
                      )
                        ? 'Sudah Selesai'
                        : 'Tandai Selesai'}
                    </button>
                  </div>
                  {pesanTts && (
                    <p className="w-full text-[12px] text-[#b45309] no-print">
                      {pesanTts}
                    </p>
                  )}
                </div>

                {/* Banner Kondisional apabila jawaban sebelumnya "Tidak tahu" */}
                {langkahAktif.kondisional && (
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#fcd34d] bg-[#fffbeb] p-4">
                    <HelpCircle
                      size={18}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-[#b45309]"
                    />
                    <div className="text-[13px]">
                      <p className="font-medium text-[#92400e]">
                        Langkah Kondisional (Perlu Verifikasi Awal)
                      </p>
                      <p className="mt-0.5 leading-relaxed text-[#78350f]">
                        {langkahAktif.prosedur.kondisi_tidak_tahu_hint ??
                          'Karena informasi kondisi belum dipastikan, langkah ini tetap ditampilkan agar tidak terlewat. Pastikan kecocokan syaratnya sebelum datang ke loket.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Tenggat & Estimasi */}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-3.5">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#6b7487]">
                      <Clock size={14} strokeWidth={1.5} />
                      <span>Tenggat Pelaporan Resmi</span>
                    </div>
                    <p className="font-mono-tabular mt-1 text-[15px] font-medium text-[#111827]">
                      {langkahAktif.tenggat_kalender
                        ? formatTanggalIndonesia(langkahAktif.tenggat_kalender)
                        : langkahAktif.prosedur.tenggat_hari_dari_kejadian !==
                            null
                          ? `${langkahAktif.prosedur.tenggat_hari_dari_kejadian} hari sejak kejadian`
                          : 'Fleksibel'}
                    </p>
                    {sisaHariAktif !== null && (
                      <p className="font-mono-tabular mt-0.5 text-[12px] text-[#b45309]">
                        {formatSisaHariLabel(sisaHariAktif)}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-3.5">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#6b7487]">
                      <ShieldCheck size={14} strokeWidth={1.5} />
                      <span>Biaya & Estimasi Proses</span>
                    </div>
                    <p className="font-mono-tabular mt-1 text-[15px] font-medium text-[#111827]">
                      {langkahAktif.prosedur.biaya}
                    </p>
                    <p className="font-mono-tabular mt-0.5 text-[12px] text-[#4b5565]">
                      Estimasi {langkahAktif.prosedur.estimasi_hari} hari kerja
                    </p>
                  </div>
                </div>

                {/* Checklist Dokumen yang Dibutuhkan */}
                <div className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[14px] font-medium text-[#111827]">
                      Dokumen yang Dibutuhkan (Klik untuk centang persiapan)
                    </h3>
                    {totalDokumenLangkah > 0 && (
                      <span className="font-mono-tabular text-[12px] font-medium text-[#1d4ed8]">
                        {dokumenSiapLangkah}/{totalDokumenLangkah} berkas siap
                      </span>
                    )}
                  </div>
                  {totalDokumenLangkah > 0 && (
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ${
                          dokumenSiapLangkah === totalDokumenLangkah
                            ? 'bg-[#16a34a]'
                            : 'bg-[#1d4ed8]'
                        }`}
                        style={{ width: `${persenDokumenLangkah}%` }}
                      />
                    </div>
                  )}
                  <div className="mt-2.5 space-y-2">
                    {langkahAktif.prosedur.syarat_dokumen.map((dok) => {
                      const tercentang = (
                        rencana.dokumenTercentang[langkahAktif.prosedur.id] ??
                        []
                      ).includes(dok.id);
                      return (
                        <button
                          key={dok.id}
                          type="button"
                          onClick={() =>
                            handleToggleDokumen(
                              langkahAktif.prosedur.id,
                              dok.id
                            )
                          }
                          className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors duration-150 ${
                            tercentang
                              ? 'border-[#86efac] bg-[#f0fdf4]'
                              : 'border-[rgba(17,24,39,0.08)] bg-white hover:bg-[#f5f7fa]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                              tercentang
                                ? 'border-[#16a34a] bg-[#16a34a] text-white'
                                : 'border-[#cbd5e1] bg-white'
                            }`}
                          >
                            {tercentang && <Check size={13} strokeWidth={2} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`text-[14px] font-medium ${
                                  tercentang
                                    ? 'text-[#166534] line-through'
                                    : 'text-[#111827]'
                                }`}
                              >
                                {dok.nama}
                              </span>
                              <span className="font-mono-tabular rounded bg-[#eceff4] px-2 py-0.5 text-[11px] text-[#4b5565]">
                                {dok.format_dokumen}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[12px] text-[#4b5565]">
                              {dok.keterangan}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dokumen Keluaran */}
                {langkahAktif.prosedur.hasil_dokumen.length > 0 && (
                  <div className="mt-5 rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-4">
                    <h3 className="text-[13px] font-medium text-[#111827]">
                      Dokumen Hasil dari Langkah Ini
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {langkahAktif.prosedur.hasil_dokumen.map((hasil) => (
                        <span
                          key={hasil.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.08)] bg-white px-3 py-1.5 text-[13px] text-[#111827]"
                        >
                          <FolderCheck
                            size={14}
                            strokeWidth={1.5}
                            className="text-[#16a34a]"
                          />
                          {hasil.nama}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Langkah Praktis */}
                {langkahAktif.prosedur.langkah_praktis && (
                  <div className="mt-6">
                    <h3 className="text-[14px] font-medium text-[#111827]">
                      Panduan Pelaksanaan di Lapangan
                    </h3>
                    <ol className="mt-2.5 space-y-2">
                      {langkahAktif.prosedur.langkah_praktis.map(
                        (teks, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#4b5565]"
                          >
                            <span className="font-mono-tabular mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eceff4] text-[11px] font-medium text-[#111827]">
                              {idx + 1}
                            </span>
                            <span>{teks}</span>
                          </li>
                        )
                      )}
                    </ol>
                  </div>
                )}

                {/* Lokasi & Cara Pengurusan */}
                <div className="mt-6 rounded-xl border border-[rgba(17,24,39,0.08)] bg-[#f5f7fa] p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="flex items-center gap-2 text-[14px] font-medium text-[#111827]">
                        <MapPin
                          size={15}
                          strokeWidth={1.5}
                          className="text-[#1d4ed8]"
                        />
                        {instansiAktif?.nama ??
                          langkahAktif.prosedur.instansi_nama}
                      </h3>
                      <p className="mt-1 text-[13px] text-[#4b5565]">
                        {instansiAktif?.alamat ?? 'Kota Malang'}
                      </p>
                      <p className="mt-1 text-[12px] text-[#6b7487]">
                        Jam layanan:{' '}
                        {instansiAktif?.jam_layanan ??
                          'Senin - Jumat 08.00 - 15.00 WIB'}
                      </p>
                      {instansiAktif?.kontak && (
                        <p className="mt-0.5 text-[12px] text-[#6b7487]">
                          Kontak: {instansiAktif.kontak}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 no-print">
                      {instansiAktif && (
                        <Link
                          href={`/app/lokasi?lokasi=${encodeURIComponent(instansiAktif.id)}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[12px] font-medium text-[#111827] hover:bg-[#eceff4]"
                        >
                          <MapPin
                            size={13}
                            strokeWidth={1.5}
                            className="text-[#1d4ed8]"
                          />
                          Lihat di Peta
                        </Link>
                      )}
                      {instansiAktif?.maps_url && (
                        <a
                          href={instansiAktif.maps_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[12px] font-medium text-[#111827] hover:bg-[#eceff4]"
                        >
                          Buka di Maps
                          <ExternalLink size={13} strokeWidth={1.5} />
                        </a>
                      )}
                      {langkahAktif.prosedur.tautan_online && (
                        <a
                          href={langkahAktif.prosedur.tautan_online}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-3 text-[12px] font-medium text-white hover:bg-[#1e40af]"
                        >
                          Portal Resmi
                          <ExternalLink size={13} strokeWidth={1.5} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Template Surat Terkait */}
                {templateTerkait.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-3.5 no-print">
                    <div>
                      <p className="text-[13px] font-medium text-[#111827]">
                        Template Surat Siap Pakai Tersedia
                      </p>
                      <p className="text-[12px] text-[#4b5565]">
                        {templateTerkait.map((t) => t.judul).join(', ')}
                      </p>
                    </div>
                    <Link
                      href={`/app/template?id=${templateTerkait[0].id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[rgba(17,24,39,0.12)] bg-[#f5f7fa] px-3 text-[12px] font-medium text-[#111827] hover:bg-[#eceff4]"
                    >
                      Buka Template
                      <ArrowRight size={13} strokeWidth={1.5} />
                    </Link>
                  </div>
                )}

                {/* Sumber Resmi & Aksi Bantuan / Lapor */}
                <div className="mt-6 border-t border-[rgba(17,24,39,0.08)] pt-4">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <p className="text-[12px] font-medium text-[#6b7487]">
                        Rujukan Regulasi Resmi
                      </p>
                      {langkahAktif.prosedur.sumber_resmi?.map((s) => (
                        <a
                          key={s.id}
                          href={s.tautan_resmi}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-start gap-1.5 text-[13px] font-medium text-[#1d4ed8] hover:underline"
                        >
                          <span className="min-w-0">{s.judul}</span>
                          <ExternalLink
                            size={13}
                            strokeWidth={1.5}
                            className="mt-0.5 shrink-0"
                          />
                        </a>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2 sm:shrink-0 no-print">
                      <button
                        type="button"
                        onClick={() => setChatTerbuka((v) => !v)}
                        className={`no-print inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-[13px] font-medium transition-colors duration-150 ${
                          chatTerbuka
                            ? 'border-[#1d4ed8] bg-[#eff4ff] text-[#1d4ed8]'
                            : 'border-[#1d4ed8]/25 bg-[#eff4ff]/70 text-[#1d4ed8] hover:bg-[#eff4ff]'
                        }`}
                      >
                        <Image
                          src="/images/robot-avatar.jpg"
                          alt=""
                          width={44}
                          height={44}
                          aria-hidden="true"
                          className="h-[22px] w-[22px] shrink-0 rounded-full object-cover ring-1 ring-[#1d4ed8]/20"
                        />
                        Tanya Asisten Langkah
                      </button>
                      <button
                        type="button"
                        onClick={() => setLaporTerbuka((v) => !v)}
                        className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[13px] font-medium text-[#4b5565] hover:bg-[#f5f7fa] hover:text-[#111827]"
                      >
                        <Flag size={15} strokeWidth={1.5} className="shrink-0" />
                        Lapor Perbedaan Syarat
                      </button>
                    </div>
                  </div>

                  {/* F4: Panel Chat per Langkah */}
                  {chatTerbuka && (
                    <div className="mt-4 rounded-xl border border-[rgba(17,24,39,0.1)] bg-[#f5f7fa] p-4 no-print">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Image
                            src="/images/robot-avatar.jpg"
                            alt="Avatar Asisten Langkah UrusSekali"
                            width={56}
                            height={56}
                            className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-[#1d4ed8]/20"
                          />
                          <p className="truncate text-[13px] font-medium text-[#111827]">
                            Asisten Khusus: {langkahAktif.prosedur.nama}
                          </p>
                        </div>
                        <span className="text-[11px] text-[#6b7487]">
                          Data pribadi otomatis disamarkan
                        </span>
                      </div>

                      <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto">
                        {(riwayatChat[langkahAktif.prosedur.id] ?? []).length ===
                        0 ? (
                          <div className="flex flex-wrap gap-2">
                            {[
                              'Apakah layanan ini gratis?',
                              'Jam buka loket & lokasi?',
                              'Dokumen apa yang wajib dibawa?',
                            ].map((saran) => (
                              <button
                                key={saran}
                                type="button"
                                onClick={() => setInputChat(saran)}
                                className="rounded-lg border border-[rgba(17,24,39,0.08)] bg-white px-3 py-1.5 text-[12px] text-[#4b5565] hover:text-[#111827]"
                              >
                                {saran}
                              </button>
                            ))}
                          </div>
                        ) : (
                          (riwayatChat[langkahAktif.prosedur.id] ?? []).map(
                            (msg, i) =>
                              msg.peran === 'warga' ? (
                                <div
                                  key={i}
                                  className="ml-8 break-words rounded-lg bg-[#1d4ed8] p-3 text-[13px] text-white whitespace-pre-line"
                                >
                                  {msg.teks}
                                </div>
                              ) : (
                                <div
                                  key={i}
                                  className="mr-4 flex items-start gap-2.5"
                                >
                                  <Image
                                    src="/images/robot-avatar.jpg"
                                    alt="Asisten Langkah"
                                    width={56}
                                    height={56}
                                    className="mt-0.5 h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-[#1d4ed8]/20"
                                  />
                                  <div className="min-w-0 flex-1 break-words rounded-lg border border-[rgba(17,24,39,0.08)] bg-white p-3 text-[13px] text-[#111827] whitespace-pre-line">
                                    {msg.teks}
                                  </div>
                                </div>
                              )
                          )
                        )}
                      </div>

                      <form
                        onSubmit={handleKirimChat}
                        className="mt-3 flex gap-2"
                      >
                        <input
                          type="text"
                          value={inputChat}
                          onChange={(e) => setInputChat(e.target.value)}
                          placeholder="Tanyakan syarat, biaya, atau jam layanan"
                          className="h-9 min-w-0 flex-1 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={memuatChat || !inputChat.trim()}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-3.5 text-[13px] font-medium text-white disabled:opacity-50"
                        >
                          <Send size={14} strokeWidth={1.5} />
                          Kirim
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Form Lapor Perbedaan Syarat */}
                  {laporTerbuka && (
                    <form
                      onSubmit={handleKirimLaporan}
                      className="mt-4 rounded-xl border border-[rgba(17,24,39,0.1)] bg-[#f5f7fa] p-4 no-print"
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          size={16}
                          strokeWidth={1.5}
                          className="mt-0.5 text-[#b45309]"
                        />
                        <div>
                          <p className="text-[13px] font-medium text-[#111827]">
                            Laporkan Perbedaan Syarat Lapangan
                          </p>
                          <p className="text-[12px] text-[#4b5565]">
                            Bantu kami menjaga akurasi SOP Kota Malang tanpa
                            menyertakan data identitas pribadi Anda.
                          </p>
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={deskripsiLaporan}
                        onChange={(e) => setDeskripsiLaporan(e.target.value)}
                        placeholder="Jelaskan syarat atau jam layanan yang berbeda saat Anda mengurus di loket"
                        className="mt-3 w-full rounded-lg border border-[rgba(17,24,39,0.12)] bg-white p-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:outline-none"
                      />
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={sumberLaporan}
                          onChange={(e) => setSumberLaporan(e.target.value)}
                          placeholder="Lokasi loket atau tanggal kunjungan (opsional)"
                          className="h-9 flex-1 rounded-lg border border-[rgba(17,24,39,0.12)] bg-white px-3 text-[13px] text-[#111827] placeholder:text-[#6b7487] focus:border-[#1d4ed8] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={deskripsiLaporan.trim().length < 10}
                          className="inline-flex h-9 items-center justify-center rounded-lg bg-[#111827] px-4 text-[13px] font-medium text-white disabled:opacity-50"
                        >
                          Kirim Laporan
                        </button>
                      </div>
                      {statusKirimLaporan && (
                        <p className="mt-2 text-[12px] font-medium text-[#166534]">
                          {statusKirimLaporan}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Berkas Sekali Jalan per Instansi */}
      {tabTampilan === 'berkas' && (
        <div className="grid gap-4 md:grid-cols-2 print:hidden">
          {rencana.hasilPeta.berkas_sekali_jalan.map((inst) => (
            <div key={inst.instansi_id} className="surface-card rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3 border-b border-[rgba(17,24,39,0.08)] pb-3">
                <div>
                  <span className="font-mono-tabular text-[12px] font-medium text-[#1d4ed8]">
                    Untuk Langkah {inst.langkah_urutan.join(' & ')}
                  </span>
                  <h3 className="mt-1 text-[16px] font-medium text-[#111827]">
                    {inst.instansi_nama}
                  </h3>
                </div>
                <span className="font-mono-tabular shrink-0 whitespace-nowrap rounded-md bg-[#eceff4] px-2.5 py-1 text-[12px] text-[#4b5565]">
                  {inst.dokumen_unik.length} berkas
                </span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {inst.dokumen_unik.map((dok) => (
                  <li
                    key={dok.id}
                    className="flex items-start justify-between gap-3 text-[13px]"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={15}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-[#1d4ed8]"
                      />
                      <div>
                        <p className="font-medium text-[#111827]">{dok.nama}</p>
                        <p className="text-[12px] text-[#6b7487]">
                          {dok.keterangan}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-tabular shrink-0 rounded bg-[#f5f7fa] px-2 py-0.5 text-[11px] text-[#4b5565]">
                      {dok.format_dokumen}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Tampilan Khusus Cetak / Unduh PDF: Seluruh Langkah & Checklist Dokumen */}
      <section className="hidden print:block print-only space-y-4">
        <div className="border-b border-[#d1d5db] pb-2">
          <h2 className="text-[16px] font-semibold text-[#111827]">
            Daftar Lengkap Langkah & Checklist Dokumen ({totalLangkah} Prosedur)
          </h2>
          <p className="mt-0.5 text-[12px] text-[#4b5565]">
            Disusun sesuai urutan syarat resmi Layanan Publik Kota Malang.
          </p>
        </div>

        {langkahDitampilkan.map((item) => {
          const selesai = rencana.langkahSelesaiIds.includes(item.prosedur.id);
          const tercentangIds =
            rencana.dokumenTercentang[item.prosedur.id] ?? [];
          const instansiLangkah = INSTANSI_LIST.find(
            (inst) => inst.id === item.prosedur.instansi_id
          );

          return (
            <article
              key={`cetak-${item.prosedur.id}`}
              className="print-avoid-break rounded-xl border border-[#d1d5db] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#e5e7eb] pb-2.5">
                <div>
                  <p className="font-mono-tabular text-[11px] font-medium text-[#1d4ed8]">
                    Langkah {item.urutan} dari {totalLangkah} · Tahap{' '}
                    {item.tahap_level}
                  </p>
                  <h3 className="mt-0.5 text-[15px] font-semibold text-[#111827]">
                    {item.prosedur.nama}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#4b5565]">
                    {item.prosedur.ringkasan}
                  </p>
                </div>
                <span className="shrink-0 rounded border border-[#d1d5db] px-2 py-0.5 text-[11px] font-medium text-[#111827]">
                  {selesai ? 'Selesai' : 'Belum Selesai'}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px] text-[#374151]">
                <div>
                  <span className="block text-[#6b7487]">Instansi Tujuan</span>
                  <span className="font-medium text-[#111827]">
                    {instansiLangkah?.nama ?? item.prosedur.instansi_nama}
                  </span>
                  {instansiLangkah?.alamat && (
                    <span className="block text-[#4b5565]">
                      {instansiLangkah.alamat}
                    </span>
                  )}
                </div>
                <div>
                  <span className="block text-[#6b7487]">
                    Estimasi & Biaya
                  </span>
                  <span className="font-medium text-[#111827]">
                    {item.prosedur.estimasi_hari} hari kerja ·{' '}
                    {item.prosedur.biaya}
                  </span>
                  {instansiLangkah?.jam_layanan && (
                    <span className="block text-[#4b5565]">
                      {instansiLangkah.jam_layanan}
                    </span>
                  )}
                </div>
                <div>
                  <span className="block text-[#6b7487]">Batas Waktu</span>
                  <span className="font-medium text-[#111827]">
                    {item.tenggat_kalender
                      ? formatTanggalIndonesia(item.tenggat_kalender)
                      : 'Fleksibel'}
                  </span>
                </div>
              </div>

              {item.prosedur.syarat_dokumen.length > 0 && (
                <div className="mt-3 border-t border-[#e5e7eb] pt-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4b5565]">
                    Checklist Dokumen ({tercentangIds.length}/
                    {item.prosedur.syarat_dokumen.length} siap)
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {item.prosedur.syarat_dokumen.map((dok) => {
                      const sudahSiap = tercentangIds.includes(dok.id);
                      return (
                        <li
                          key={`cetak-dok-${item.prosedur.id}-${dok.id}`}
                          className="flex items-start justify-between gap-2 text-[12px] text-[#111827]"
                        >
                          <span>
                            {sudahSiap ? '[x]' : '[ ]'}{' '}
                            <span className="font-medium">{dok.nama}</span>
                            {dok.keterangan ? ` (${dok.keterangan})` : ''}
                          </span>
                          <span className="font-mono-tabular shrink-0 text-[11px] text-[#4b5565]">
                            {dok.format_dokumen}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
