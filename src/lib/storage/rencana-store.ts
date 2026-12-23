// src/lib/storage/rencana-store.ts
'use client';

import { SEMUA_PROSEDUR } from '@/data/kota-malang-kb';
import { susunPetaUrusan } from '@/lib/rule-engine/planner';
import { HasilPetaUrusan, InputRencana } from '@/lib/rule-engine/types';
import { buatTokenAksesAnonim } from '@/lib/utils/format';

export interface RencanaTersimpan {
  id: string;
  token_akses: string;
  judul: string;
  narasiTersamarkan: string;
  inputRencana: InputRencana;
  hasilPeta: HasilPetaUrusan;
  langkahSelesaiIds: string[];
  dokumenTercentang: Record<string, string[]>;
  dibuatPada: string;
  diperbaruiPada: string;
}

export interface PreferensiPengguna {
  namaSapaan: string;
  kecamatanDefault: string;
  pengingatTenggat: boolean;
  pembaruanRegulasi: boolean;
}

export interface LaporanTersimpan {
  id: string;
  prosedurId: string;
  prosedurNama: string;
  deskripsiPerbedaan: string;
  sumberInformasi?: string;
  status: 'baru' | 'ditinjau' | 'selesai';
  dibuatPada: string;
}

const STORAGE_RENCANA_KEY = 'urussekali_rencana_v1';
const STORAGE_PREF_KEY = 'urussekali_pref_v1';
const STORAGE_LAPORAN_KEY = 'urussekali_laporan_v1';

export const DEFAULT_PREFERENSI: PreferensiPengguna = {
  namaSapaan: 'Warga Malang',
  kecamatanDefault: 'Lowokwaru',
  pengingatTenggat: true,
  pembaruanRegulasi: true,
};

function buatContohRencanaAwal(): RencanaTersimpan[] {
  const input1: InputRencana = {
    peristiwa_id: 'kematian',
    tanggal_kejadian: '2026-12-04',
    kecamatan_malang: 'Lowokwaru',
    fakta: {
      tempat_meninggal: 'faskes',
      status_kerja: 'pns',
      kepesertaan_bpjs: 'mandiri',
      punya_rekening_bank: 'true',
    },
  };
  const hasil1 = susunPetaUrusan(SEMUA_PROSEDUR, input1);

  const input2: InputRencana = {
    peristiwa_id: 'pindah',
    tanggal_kejadian: '2026-12-07',
    kecamatan_malang: 'Sukun',
    fakta: {
      arah_pindah: 'datang',
      status_hunian: 'menumpang',
      punya_bpjs: 'true',
    },
  };
  const hasil2 = susunPetaUrusan(SEMUA_PROSEDUR, input2);

  return [
    {
      id: 'rencana-contoh-kematian',
      token_akses: 'demo-kematian-malang-2026',
      judul: 'Kematian Keluarga (Pensiunan ASN)',
      narasiTersamarkan:
        'Ayah saya pensiunan PNS meninggal minggu lalu di RS Saiful Anwar, domisili Lowokwaru.',
      inputRencana: input1,
      hasilPeta: hasil1,
      langkahSelesaiIds: ['proc-akta-kematian'],
      dokumenTercentang: {
        'proc-akta-kematian': [
          'doc-surat-ket-kematian-awal',
          'doc-kk-lama',
          'doc-ktp-almarhum',
          'doc-ktp-pelapor',
        ],
      },
      dibuatPada: '2026-12-05T09:15:00.000Z',
      diperbaruiPada: '2026-12-10T14:30:00.000Z',
    },
    {
      id: 'rencana-contoh-pindah',
      token_akses: 'demo-pindah-malang-2026',
      judul: 'Pindah Datang ke Kota Malang',
      narasiTersamarkan:
        'Saya baru menikah dan pindah datang ke Kecamatan Sukun Kota Malang, menumpang KK keluarga.',
      inputRencana: input2,
      hasilPeta: hasil2,
      langkahSelesaiIds: [],
      dokumenTercentang: {},
      dibuatPada: '2026-12-08T10:00:00.000Z',
      diperbaruiPada: '2026-12-08T10:00:00.000Z',
    },
  ];
}

export function muatSemuaRencana(): RencanaTersimpan[] {
  if (typeof window === 'undefined') return buatContohRencanaAwal();
  try {
    const raw = window.localStorage.getItem(STORAGE_RENCANA_KEY);
    if (!raw) {
      const seed = buatContohRencanaAwal();
      window.localStorage.setItem(STORAGE_RENCANA_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return buatContohRencanaAwal();
    return parsed;
  } catch {
    return buatContohRencanaAwal();
  }
}

export function simpanDaftarRencana(daftar: RencanaTersimpan[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_RENCANA_KEY, JSON.stringify(daftar));
  } catch {
    // Abaikan kuota storage penuh
  }
}

export function muatRencanaById(id: string): RencanaTersimpan | undefined {
  const daftar = muatSemuaRencana();
  return daftar.find((item) => item.id === id);
}

export function buatDanSimpanRencanaBaru(params: {
  judul: string;
  narasiTersamarkan: string;
  inputRencana: InputRencana;
}): RencanaTersimpan {
  const hasilPeta = susunPetaUrusan(SEMUA_PROSEDUR, params.inputRencana);
  const now = new Date().toISOString();
  const rencanaBaru: RencanaTersimpan = {
    id: `rencana-${Date.now().toString(36)}`,
    token_akses: buatTokenAksesAnonim(),
    judul: params.judul,
    narasiTersamarkan: params.narasiTersamarkan,
    inputRencana: params.inputRencana,
    hasilPeta,
    langkahSelesaiIds: [],
    dokumenTercentang: {},
    dibuatPada: now,
    diperbaruiPada: now,
  };
  const daftar = muatSemuaRencana();
  simpanDaftarRencana([rencanaBaru, ...daftar]);

  if (typeof window !== 'undefined') {
    void fetch('/api/rencana', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token_akses: rencanaBaru.token_akses,
        peristiwa_id: params.inputRencana.peristiwa_id,
        tanggal_kejadian: params.inputRencana.tanggal_kejadian || null,
        kecamatan_malang: params.inputRencana.kecamatan_malang || null,
        fakta: params.inputRencana.fakta,
        langkah: hasilPeta.langkah.map((item) => ({
          prosedur_id: item.prosedur.id,
          tahap_level: item.tahap_level,
          urutan: item.urutan,
          status: item.status === 'kondisional' ? 'kondisional' : 'belum',
          tenggat_kalender: item.tenggat_kalender ?? null,
        })),
      }),
    }).catch(() => {
      // Abaikan kegagalan jaringan; data tetap aman di localStorage
    });
  }

  return rencanaBaru;
}

export function toggleLangkahSelesai(
  rencanaId: string,
  prosedurId: string
): RencanaTersimpan | undefined {
  const daftar = muatSemuaRencana();
  const idx = daftar.findIndex((r) => r.id === rencanaId);
  if (idx === -1) return undefined;

  const target = daftar[idx];
  const sudahSelesai = target.langkahSelesaiIds.includes(prosedurId);
  const langkahSelesaiIds = sudahSelesai
    ? target.langkahSelesaiIds.filter((id) => id !== prosedurId)
    : [...target.langkahSelesaiIds, prosedurId];

  const diperbarui: RencanaTersimpan = {
    ...target,
    langkahSelesaiIds,
    diperbaruiPada: new Date().toISOString(),
  };
  daftar[idx] = diperbarui;
  simpanDaftarRencana(daftar);

  if (typeof window !== 'undefined' && target.token_akses) {
    const langkahAsli = target.hasilPeta.langkah.find(
      (l) => l.prosedur.id === prosedurId
    );
    const statusBaru = !sudahSelesai
      ? 'selesai'
      : langkahAsli?.status === 'kondisional'
        ? 'kondisional'
        : 'belum';

    void fetch(`/api/rencana/${encodeURIComponent(target.token_akses)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prosedur_id: prosedurId,
        status: statusBaru,
      }),
    }).catch(() => {
      // Abaikan kegagalan jaringan; progres tetap tersimpan di localStorage
    });
  }

  return diperbarui;
}

export function toggleDokumenTercentang(
  rencanaId: string,
  prosedurId: string,
  dokumenId: string
): RencanaTersimpan | undefined {
  const daftar = muatSemuaRencana();
  const idx = daftar.findIndex((r) => r.id === rencanaId);
  if (idx === -1) return undefined;

  const target = daftar[idx];
  const saatIni = target.dokumenTercentang[prosedurId] ?? [];
  const sudah = saatIni.includes(dokumenId);
  const berikutnya = sudah
    ? saatIni.filter((d) => d !== dokumenId)
    : [...saatIni, dokumenId];

  const diperbarui: RencanaTersimpan = {
    ...target,
    dokumenTercentang: {
      ...target.dokumenTercentang,
      [prosedurId]: berikutnya,
    },
    diperbaruiPada: new Date().toISOString(),
  };
  daftar[idx] = diperbarui;
  simpanDaftarRencana(daftar);
  return diperbarui;
}

export function hapusRencana(rencanaId: string): RencanaTersimpan[] {
  const daftar = muatSemuaRencana().filter((r) => r.id !== rencanaId);
  simpanDaftarRencana(daftar);
  return daftar;
}

export function muatPreferensi(): PreferensiPengguna {
  if (typeof window === 'undefined') return DEFAULT_PREFERENSI;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREF_KEY);
    if (!raw) return DEFAULT_PREFERENSI;
    return { ...DEFAULT_PREFERENSI, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENSI;
  }
}

export function simpanPreferensi(pref: PreferensiPengguna): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_PREF_KEY, JSON.stringify(pref));
}

export function muatLaporanPerubahan(): LaporanTersimpan[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_LAPORAN_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function tambahLaporanPerubahan(laporan: LaporanTersimpan): void {
  if (typeof window === 'undefined') return;
  const daftar = muatLaporanPerubahan();
  window.localStorage.setItem(
    STORAGE_LAPORAN_KEY,
    JSON.stringify([laporan, ...daftar])
  );
}
