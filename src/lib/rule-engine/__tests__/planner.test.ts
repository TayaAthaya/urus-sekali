// src/lib/rule-engine/__tests__/planner.test.ts
import { describe, it, expect } from 'vitest';
import {
  susunPetaUrusan,
  SiklusDependensiError,
  tambahHariTanggal,
} from '../planner';
import {
  deteksiPertanyaanKlarifikasi,
  evaluasiKondisi,
} from '../evaluator';
import { DefinisiProsedur, PertanyaanKlarifikasi } from '../types';
import { samarkanPII } from '../../security/pii-masker';
import { ekstrakFaktaDariNarasi } from '../narrative-parser';
import { SEMUA_PROSEDUR } from '@/data/kota-malang-kb';

const mockProsedurKematian: DefinisiProsedur[] = [
  {
    id: 'proc-akta-kematian',
    peristiwa_id: 'kematian',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang',
    nama: 'Penerbitan Akta Kematian',
    ringkasan: 'Pencatatan kematian resmi di Dukcapil.',
    kanal: 'hybrid',
    tautan_online: 'https://dispendukcapil.malangkota.go.id',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-surat-ket-dokter',
        nama: 'Surat Keterangan Kematian RS/Kelurahan',
        keterangan: 'Asli',
        format_dokumen: 'Asli',
      },
      {
        id: 'doc-kk-lama',
        nama: 'Kartu Keluarga (KK) Asli',
        keterangan: 'Asli',
        format_dokumen: 'Asli',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Resmi',
        format_dokumen: 'PDF/Cetak',
      },
    ],
  },
  {
    id: 'proc-update-kk',
    peristiwa_id: 'kematian',
    instansi_id: 'dukcapil-malang',
    instansi_nama: 'Dispendukcapil Kota Malang',
    nama: 'Pembaruan Kartu Keluarga (KK)',
    ringkasan: 'Penghapusan anggota keluarga yang wafat dari KK.',
    kanal: 'hybrid',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: { all: [] },
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Dari tahap 1',
        format_dokumen: 'Fotokopi',
      },
      {
        id: 'doc-kk-lama',
        nama: 'Kartu Keluarga (KK) Asli',
        keterangan: 'Asli',
        format_dokumen: 'Asli',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'Resmi',
        format_dokumen: 'PDF/Cetak',
      },
    ],
  },
  {
    id: 'proc-klaim-taspen',
    peristiwa_id: 'kematian',
    instansi_id: 'taspen-malang',
    instansi_nama: 'PT Taspen Cabang Malang',
    nama: 'Klaim Jaminan Kematian & Pensiun Terusan',
    ringkasan: 'Pengajuan hak jaminan bagi ahli waris pensiunan ASN/PNS.',
    kanal: 'offline',
    estimasi_hari: 5,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 365,
    wajib: true,
    kondisi_aktivasi: {
      field: 'status_kerja',
      op: 'eq',
      value: 'pns',
    },
    kondisi_tidak_tahu_hint:
      'Periksa apakah almarhum memiliki Kartu TASPEN atau SK Pensiun terakhir.',
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Legalisir',
        format_dokumen: 'Fotokopi Legalisir',
      },
      {
        id: 'doc-kk-baru',
        nama: 'Kartu Keluarga (KK) Terbaru',
        keterangan: 'Setelah pembaruan',
        format_dokumen: 'Fotokopi',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-cair-taspen',
        nama: 'SKPP & Bukti Pencairan JKM Taspen',
        keterangan: 'Resmi',
        format_dokumen: 'Dokumen/Transfer',
      },
    ],
  },
  {
    id: 'proc-nonaktif-bpjs',
    peristiwa_id: 'kematian',
    instansi_id: 'bpjs-kes-malang',
    instansi_nama: 'BPJS Kesehatan Cabang Malang',
    nama: 'Penonaktifan Kepesertaan BPJS Kesehatan',
    ringkasan: 'Menghentikan kepesertaan agar tagihan iuran tidak berjalan.',
    kanal: 'hybrid',
    estimasi_hari: 1,
    biaya: 'Gratis (Rp 0)',
    tenggat_hari_dari_kejadian: 30,
    wajib: true,
    kondisi_aktivasi: {
      field: 'kepesertaan_bpjs',
      op: 'in',
      value: ['pbi', 'mandiri'],
    },
    kondisi_tidak_tahu_hint:
      'Cek status kepesertaan lewat PANDAWA atau aplikasi Mobile JKN.',
    syarat_dokumen: [
      {
        id: 'doc-akta-kematian',
        nama: 'Kutipan Akta Kematian',
        keterangan: 'Dari tahap 1',
        format_dokumen: 'Fotokopi/Digital',
      },
    ],
    hasil_dokumen: [
      {
        id: 'doc-bukti-nonaktif-bpjs',
        nama: 'Bukti Penonaktifan BPJS',
        keterangan: 'PANDAWA/Loket',
        format_dokumen: 'Digital',
      },
    ],
  },
];

describe('Rule Engine UrusSekali', () => {
  it('menyusun urutan ketergantungan dokumen (DAG) dan tahap paralel untuk Persona Dina', () => {
    const hasil = susunPetaUrusan(mockProsedurKematian, {
      peristiwa_id: 'kematian',
      tanggal_kejadian: '2026-12-01',
      kecamatan_malang: 'Lowokwaru',
      fakta: {
        status_kerja: 'pns',
        kepesertaan_bpjs: 'mandiri',
      },
    });

    expect(hasil.total_langkah).toBe(4);
    expect(hasil.langkah[0].prosedur.id).toBe('proc-akta-kematian');
    expect(hasil.langkah[0].tahap_level).toBe(1);
    expect(hasil.langkah[0].tenggat_kalender).toBe('2026-12-31');

    // Tahap 2: pembaruan KK dan penonaktifan BPJS berjalan paralel setelah Akta Kematian terbit
    const tahap2Ids = hasil.langkah
      .filter((l) => l.tahap_level === 2)
      .map((l) => l.prosedur.id);
    expect(tahap2Ids).toContain('proc-update-kk');
    expect(tahap2Ids).toContain('proc-nonaktif-bpjs');

    // Tahap 3: Klaim Taspen membutuhkan Akta Kematian + KK Terbaru
    const taspen = hasil.langkah.find(
      (l) => l.prosedur.id === 'proc-klaim-taspen'
    );
    expect(taspen?.tahap_level).toBe(3);
    expect(taspen?.kondisional).toBe(false);
    expect(taspen?.tenggat_kalender).toBe(
      tambahHariTanggal('2026-12-01', 365)
    );

    // Berkas Sekali Jalan menggabungkan langkah Dukcapil dalam satu ringkasan
    const berkasDukcapil = hasil.berkas_sekali_jalan.find(
      (b) => b.instansi_id === 'dukcapil-malang'
    );
    expect(berkasDukcapil?.langkah_urutan).toEqual([1, 2]);
  });

  it('menangani jawaban "tidak_tahu" sebagai langkah kondisional', () => {
    const hasil = susunPetaUrusan(mockProsedurKematian, {
      peristiwa_id: 'kematian',
      tanggal_kejadian: '2026-12-01',
      fakta: {
        status_kerja: 'tidak_tahu',
        kepesertaan_bpjs: 'tidak_ada',
      },
    });

    const taspen = hasil.langkah.find(
      (l) => l.prosedur.id === 'proc-klaim-taspen'
    );
    const bpjs = hasil.langkah.find(
      (l) => l.prosedur.id === 'proc-nonaktif-bpjs'
    );

    expect(taspen).toBeDefined();
    expect(taspen?.kondisional).toBe(true);
    expect(taspen?.status).toBe('kondisional');
    expect(bpjs).toBeUndefined();
  });

  it('mendeteksi ketergantungan melingkar (cycle) dengan SiklusDependensiError', () => {
    const cyclicProsedur: DefinisiProsedur[] = [
      {
        ...mockProsedurKematian[0],
        id: 'proc-a',
        syarat_dokumen: [
          {
            id: 'doc-b',
            nama: 'Doc B',
            keterangan: 'Dari B',
            format_dokumen: 'Asli',
          },
        ],
        hasil_dokumen: [
          {
            id: 'doc-a',
            nama: 'Doc A',
            keterangan: 'Dari A',
            format_dokumen: 'Asli',
          },
        ],
      },
      {
        ...mockProsedurKematian[1],
        id: 'proc-b',
        syarat_dokumen: [
          {
            id: 'doc-a',
            nama: 'Doc A',
            keterangan: 'Dari A',
            format_dokumen: 'Asli',
          },
        ],
        hasil_dokumen: [
          {
            id: 'doc-b',
            nama: 'Doc B',
            keterangan: 'Dari B',
            format_dokumen: 'Asli',
          },
        ],
      },
    ];

    expect(() =>
      susunPetaUrusan(cyclicProsedur, {
        peristiwa_id: 'kematian',
        fakta: {},
      })
    ).toThrow(SiklusDependensiError);
  });

  it('membatasi pertanyaan klarifikasi maksimal 5 fakta wajib yang belum dijawab', () => {
    const pertanyaan: PertanyaanKlarifikasi[] = Array.from(
      { length: 7 },
      (_, idx) => ({
        field: `fakta_${idx}`,
        pertanyaan: `Pertanyaan ${idx}`,
        opsi: [{ value: 'tidak_tahu', label: 'Tidak tahu' }],
      })
    );

    const hasil = deteksiPertanyaanKlarifikasi(pertanyaan, {
      fakta_0: 'terisi',
    });

    expect(hasil).toHaveLength(5);
    expect(hasil[0].field).toBe('fakta_1');
  });

  it('menyamarkan PII (NIK 16 digit, nomor telepon, rekening/BPJS, email)', () => {
    const mentah =
      'NIK ayah saya 3573051204650001 dan no HP 081234567890, no rek 123456789012, email dina@example.com.';
    const tersamarkan = samarkanPII(mentah);

    expect(tersamarkan).toContain('[NIK_DISAMARKAN]');
    expect(tersamarkan).toContain('[TELEPON_DISAMARKAN]');
    expect(tersamarkan).toContain('[NOMOR_DISAMARKAN]');
    expect(tersamarkan).toContain('[EMAIL_DISAMARKAN]');
    expect(tersamarkan).not.toContain('3573051204650001');
    expect(tersamarkan).not.toContain('081234567890');
  });

  it('mengekstrak peristiwa dan fakta awal dari narasi warga dengan aman', () => {
    const hasil = ekstrakFaktaDariNarasi(
      'Ayah saya pensiunan PNS meninggal minggu lalu di RS Saiful Anwar, domisili Lowokwaru. NIK 3573051204650001.',
      '2026-12-11'
    );

    expect(hasil.narasiTersamarkan).toContain('[NIK_DISAMARKAN]');
    expect(hasil.inputRencana.peristiwa_id).toBe('kematian');
    expect(hasil.inputRencana.kecamatan_malang).toBe('Lowokwaru');
    expect(hasil.inputRencana.tanggal_kejadian).toBe('2026-12-04');
    expect(hasil.inputRencana.fakta.status_kerja).toBe('pns');
    expect(hasil.inputRencana.fakta.tempat_meninggal).toBe('faskes');
  });

  it('mengevaluasi kombinasi operator all/any/neq dengan benar', () => {
    const res = evaluasiKondisi(
      {
        all: [
          { field: 'status_kerja', op: 'neq', value: 'mandiri' },
          {
            any: [
              { field: 'kepesertaan_bpjs', op: 'eq', value: 'pbi' },
              { field: 'kepesertaan_bpjs', op: 'eq', value: 'mandiri' },
            ],
          },
        ],
      },
      { status_kerja: 'pns', kepesertaan_bpjs: 'mandiri' }
    );
    expect(res).toEqual({ aktif: true, kondisional: false });
  });

  it('memvalidasi seluruh knowledge base Kota Malang (4 peristiwa) bebas siklus DAG', () => {
    const skenario: Array<{
      peristiwa_id: 'kematian' | 'kelahiran' | 'pernikahan' | 'pindah';
      fakta: Record<string, string>;
    }> = [
      {
        peristiwa_id: 'kematian',
        fakta: {
          tempat_meninggal: 'rumah',
          status_kerja: 'pns',
          kepesertaan_bpjs: 'mandiri',
          punya_rekening_bank: 'true',
        },
      },
      {
        peristiwa_id: 'kelahiran',
        fakta: {
          punya_buku_nikah: 'false',
          kepesertaan_bpjs_ortu: 'aktif',
        },
      },
      {
        peristiwa_id: 'pernikahan',
        fakta: {
          agama_catin: 'islam',
          beda_domisili: 'true',
          punya_bpjs: 'true',
        },
      },
      {
        peristiwa_id: 'pindah',
        fakta: {
          arah_pindah: 'datang',
          status_hunian: 'menumpang',
          punya_bpjs: 'true',
        },
      },
    ];

    for (const s of skenario) {
      const peta = susunPetaUrusan(SEMUA_PROSEDUR, {
        peristiwa_id: s.peristiwa_id,
        tanggal_kejadian: '2026-12-01',
        kecamatan_malang: 'Lowokwaru',
        fakta: s.fakta,
      });
      expect(peta.total_langkah).toBeGreaterThan(0);
      expect(peta.berkas_sekali_jalan.length).toBeGreaterThan(0);
    }
  });
});
