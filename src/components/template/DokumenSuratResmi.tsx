'use client';

import React from 'react';

interface DokumenSuratResmiProps {
  templateId: string;
  values: Record<string, string>;
  fallbackText: string;
}

interface BarisIdentitasProps {
  label: string;
  nilai?: string;
  placeholder: string;
  lebarLabel?: string;
}

function NilaiTeks({
  nilai,
  placeholder,
}: {
  nilai?: string;
  placeholder: string;
}) {
  const bersih = nilai?.trim();
  if (bersih) {
    return <span>{bersih}</span>;
  }
  return (
    <span className="italic text-[#4b5565] print:not-italic print:text-black">
      {placeholder}
    </span>
  );
}

function BarisIdentitas({
  label,
  nilai,
  placeholder,
  lebarLabel = 'w-[170px] sm:w-[195px]',
}: BarisIdentitasProps) {
  return (
    <tr className="align-top">
      <td className={`${lebarLabel} py-0.5 pr-2`}>{label}</td>
      <td className="w-[14px] py-0.5 text-center">:</td>
      <td className="py-0.5">
        <NilaiTeks nilai={nilai} placeholder={placeholder} />
      </td>
    </tr>
  );
}

function KotakMaterai() {
  return (
    <div className="my-2 inline-flex h-[54px] w-[92px] flex-col items-center justify-center border border-dashed border-[#555555] text-center text-[9pt] leading-[1.2] text-[#444444] print:border-black print:text-black">
      <span>Materai</span>
      <span className="font-bold">Rp 10.000</span>
    </div>
  );
}

function NamaTandaTangan({ nama }: { nama?: string }) {
  const bersih = nama?.trim();
  return (
    <p className="font-bold">
      (&nbsp;
      {bersih ? (
        <span className="underline underline-offset-2">{bersih}</span>
      ) : (
        <span className="font-normal">........................................</span>
      )}
      &nbsp;)
    </p>
  );
}

export function DokumenSuratResmi({
  templateId,
  values,
  fallbackText,
}: DokumenSuratResmiProps) {
  const v = values;

  if (templateId === 'tpl-surat-kuasa') {
    return (
      <article className="dokumen-surat-resmi space-y-4">
        <header className="pb-2 text-center">
          <h3 className="text-[13pt] font-bold uppercase tracking-[0.02em] underline underline-offset-4">
            SURAT KUASA PENGURUSAN ADMINISTRASI KEPENDUDUKAN
          </h3>
        </header>

        <p className="text-justify">Yang bertanda tangan di bawah ini:</p>

        <table className="w-full border-collapse pl-4 leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Lengkap"
              nilai={v.pemberi_nama}
              placeholder="[Nama Pemberi Kuasa]"
            />
            <BarisIdentitas
              label="Alamat"
              nilai={v.pemberi_alamat}
              placeholder="[Alamat Domisili di Kota Malang]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Selanjutnya disebut sebagai <strong>PEMBERI KUASA</strong>.
        </p>

        <p className="text-justify">
          Dengan ini memberikan kuasa sepenuhnya kepada:
        </p>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Lengkap"
              nilai={v.penerima_nama}
              placeholder="[Nama Penerima Kuasa]"
            />
            <BarisIdentitas
              label="Hubungan Keluarga"
              nilai={v.hubungan}
              placeholder="[Hubungan Keluarga]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Selanjutnya disebut sebagai <strong>PENERIMA KUASA</strong>.
        </p>

        <p className="text-justify">
          Untuk mengurus, menyerahkan berkas persyaratan, serta mengambil
          dokumen hasil layanan administrasi kependudukan berupa:
        </p>

        <p className="pl-6 text-justify font-bold">
          <NilaiTeks
            nilai={v.keperluan}
            placeholder="[Sebutkan jenis layanan, misal: Akta Kematian dan Pembaruan KK]"
          />
        </p>

        <p className="text-justify">
          di Dinas Kependudukan dan Pencatatan Sipil (Dispendukcapil) Kota
          Malang / Kecamatan terkait.
        </p>

        <p className="text-justify">
          Demikian surat kuasa ini dibuat dengan sebenarnya untuk dipergunakan
          sebagaimana mestinya.
        </p>

        <div className="pt-4">
          <div className="grid grid-cols-2 gap-6 leading-[1.35]">
            <div className="text-center">
              <p className="invisible select-none">Kota Malang, ...</p>
              <p className="mt-1">Penerima Kuasa,</p>
              <div className="flex min-h-[76px] items-center justify-center" />
              <NamaTandaTangan nama={v.penerima_nama} />
            </div>

            <div className="text-center">
              <p>Kota Malang, .............................. 2026</p>
              <p className="mt-1">Pemberi Kuasa,</p>
              <div className="flex min-h-[76px] items-center justify-center">
                <KotakMaterai />
              </div>
              <NamaTandaTangan nama={v.pemberi_nama} />
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (templateId === 'tpl-ahli-waris') {
    return (
      <article className="dokumen-surat-resmi space-y-4">
        <header className="pb-2 text-center">
          <h3 className="text-[13pt] font-bold uppercase tracking-[0.02em] underline underline-offset-4">
            SURAT PERNYATAAN AHLI WARIS
          </h3>
        </header>

        <p className="text-justify">
          Kami yang bertanda tangan di bawah ini adalah para ahli waris yang sah
          dari almarhum / almarhumah:
        </p>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Lengkap"
              nilai={v.nama_almarhum}
              placeholder="[Nama Almarhum / Almarhumah]"
            />
            <BarisIdentitas
              label="Tanggal Meninggal"
              nilai={v.tanggal_wafat}
              placeholder="[Tanggal Wafat]"
            />
            <BarisIdentitas
              label="Alamat Terakhir"
              nilai={v.alamat_akhir}
              placeholder="[Alamat Terakhir di Kota Malang]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Menyatakan dengan sesungguhnya bahwa ahli waris yang sah dari almarhum
          / almarhumah tersebut di atas adalah:
        </p>

        <div className="whitespace-pre-line pl-6 leading-[1.5]">
          <NilaiTeks
            nilai={v.daftar_waris}
            placeholder={'1. [Nama Istri / Suami]\n2. [Nama Anak Kandung]'}
          />
        </div>

        <p className="text-justify">
          Surat pernyataan ini dibuat dengan penuh kesadaran tanpa paksaan dari
          pihak mana pun untuk keperluan administrasi klaim jaminan kematian,
          pensiun terusan, atau perbankan. Apabila di kemudian hari pernyataan
          ini tidak benar, kami bersedia menanggung segala akibat hukumnya.
        </p>

        <div className="pt-3 leading-[1.35]">
          <div className="ml-auto w-full text-center sm:w-1/2">
            <p>Kota Malang, .............................. 2026</p>
            <p className="mt-1">Para Ahli Waris,</p>
            <div className="flex min-h-[76px] items-center justify-center">
              <KotakMaterai />
            </div>
            <p className="text-[10.5pt] italic text-[#4b5565] print:text-black">
              (Tanda tangan dan nama terang seluruh ahli waris)
            </p>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-center font-bold">
              Mengetahui / Membenarkan:
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <p>Ketua RT / RW,</p>
                <div className="min-h-[68px]" />
                <NamaTandaTangan />
              </div>
              <div className="text-center">
                <p>Lurah Setempat,</p>
                <div className="min-h-[68px]" />
                <NamaTandaTangan />
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (templateId === 'tpl-sptjm-kematian') {
    return (
      <article className="dokumen-surat-resmi space-y-4">
        <header className="pb-2 text-center leading-[1.35]">
          <h3 className="text-[13pt] font-bold uppercase tracking-[0.02em]">
            SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)
          </h3>
          <p className="text-[12.5pt] font-bold uppercase underline underline-offset-4">
            KEBENARAN DATA KEMATIAN
          </p>
        </header>

        <p className="text-justify">Saya yang bertanda tangan di bawah ini:</p>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Lengkap"
              nilai={v.pelapor_nama}
              placeholder="[Nama Pelapor]"
            />
            <BarisIdentitas
              label="Alamat"
              nilai={v.pelapor_alamat}
              placeholder="[Alamat Pelapor di Kota Malang]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Menyatakan dengan sebenarnya bahwa:
        </p>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Almarhum"
              nilai={v.almarhum_nama}
              placeholder="[Nama Almarhum / Almarhumah]"
            />
            <BarisIdentitas
              label="Tanggal Meninggal"
              nilai={v.tanggal_wafat}
              placeholder="[Tanggal Meninggal Dunia]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Demikian surat pernyataan ini saya buat dengan sebenar-benarnya
          sebagai pelengkap pencatatan kematian di Dinas Kependudukan dan
          Pencatatan Sipil Kota Malang. Apabila di kemudian hari pernyataan ini
          tidak benar, saya bersedia diproses sesuai ketentuan peraturan
          perundang-undangan yang berlaku.
        </p>

        <div className="pt-4 leading-[1.35]">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-6 text-center">
              <div>
                <p className="invisible select-none">Kota Malang, ...</p>
                <p className="mt-1">Saksi I,</p>
                <div className="min-h-[56px]" />
                <NamaTandaTangan />
              </div>
              <div>
                <p>Saksi II,</p>
                <div className="min-h-[56px]" />
                <NamaTandaTangan />
              </div>
            </div>

            <div className="text-center">
              <p>Kota Malang, .............................. 2026</p>
              <p className="mt-1">Yang Membuat Pernyataan,</p>
              <div className="flex min-h-[84px] items-center justify-center">
                <KotakMaterai />
              </div>
              <NamaTandaTangan nama={v.pelapor_nama} />
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (templateId === 'tpl-izin-tumpang-kk') {
    return (
      <article className="dokumen-surat-resmi space-y-4">
        <header className="pb-2 text-center leading-[1.35]">
          <h3 className="text-[13pt] font-bold uppercase tracking-[0.02em] underline underline-offset-4">
            SURAT PERNYATAAN TIDAK KEBERATAN MENUMPANG KARTU KELUARGA
          </h3>
        </header>

        <p className="text-justify">Saya yang bertanda tangan di bawah ini:</p>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Pemilik / Kepala KK"
              nilai={v.pemilik_nama}
              placeholder="[Nama Pemilik Rumah / Kepala KK Tujuan]"
              lebarLabel="w-[185px] sm:w-[215px]"
            />
            <BarisIdentitas
              label="Alamat Lengkap"
              nilai={v.alamat_tujuan}
              placeholder="[Alamat Lengkap di Kota Malang]"
              lebarLabel="w-[185px] sm:w-[215px]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Dengan ini menyatakan <strong>TIDAK KEBERATAN</strong> atas penggunaan
          alamat rumah dan penumpangan dalam Kartu Keluarga (KK) saya oleh:
        </p>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Pemohon"
              nilai={v.pendatang_nama}
              placeholder="[Nama Warga Pemohon]"
              lebarLabel="w-[185px] sm:w-[215px]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Surat pernyataan ini dibuat dengan sebenarnya untuk keperluan
          pendaftaran perpindahan penduduk dan pembaruan Kartu Keluarga di Dinas
          Kependudukan dan Pencatatan Sipil Kota Malang.
        </p>

        <div className="pt-4 leading-[1.35]">
          <div className="ml-auto w-full text-center sm:w-1/2">
            <p>Kota Malang, .............................. 2026</p>
            <p className="mt-1">Yang Menyatakan,</p>
            <div className="flex min-h-[78px] items-center justify-center">
              <KotakMaterai />
            </div>
            <NamaTandaTangan nama={v.pemilik_nama} />
          </div>
        </div>
      </article>
    );
  }

  if (templateId === 'tpl-pengantar-rt-rw') {
    return (
      <article className="dokumen-surat-resmi space-y-4">
        <header className="border-b-[3px] border-double border-black pb-3 text-center leading-[1.3]">
          <p className="text-[12pt] font-bold uppercase">
            PENGURUS RUKUN TETANGGA / RUKUN WARGA
          </p>
          <p className="text-[11.5pt] font-bold uppercase">
            <NilaiTeks
              nilai={v.rt_rw}
              placeholder="[RT / RW, KELURAHAN, KOTA MALANG]"
            />
          </p>
          <p className="text-[10.5pt]">KOTA MALANG</p>
        </header>

        <div className="pt-1 text-center leading-[1.35]">
          <h3 className="text-[13pt] font-bold uppercase tracking-[0.02em] underline underline-offset-4">
            SURAT PENGANTAR
          </h3>
          <p className="mt-0.5 text-[11pt]">
            Nomor: ........ / RT-RW / ........ / 2026
          </p>
        </div>

        <p className="text-justify">
          Yang bertanda tangan di bawah ini Ketua RT / RW menerangkan bahwa:
        </p>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Nama Pemohon"
              nilai={v.pemohon}
              placeholder="[Nama Pemohon]"
            />
            <BarisIdentitas
              label="Wilayah Domisili"
              nilai={v.rt_rw}
              placeholder="[RT / RW / Kelurahan, Kota Malang]"
            />
            <BarisIdentitas
              label="Keperluan"
              nilai={v.keperluan}
              placeholder="[Pengurusan Surat Keterangan di Kelurahan Kota Malang]"
            />
          </tbody>
        </table>

        <p className="text-justify">
          Adalah benar warga yang berdomisili di lingkungan kami dan memerlukan
          surat keterangan lanjutan dari Kantor Kelurahan setempat sesuai
          keperluan tersebut di atas.
        </p>

        <p className="text-justify">
          Demikian surat pengantar ini dibuat untuk dipergunakan sebagaimana
          mestinya.
        </p>

        <div className="pt-4 leading-[1.35]">
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <p className="invisible select-none">Kota Malang, ...</p>
              <p className="mt-1">Mengetahui,</p>
              <p>Ketua RW,</p>
              <div className="min-h-[68px]" />
              <NamaTandaTangan />
            </div>

            <div className="text-center">
              <p>Kota Malang, .............................. 2026</p>
              <p className="mt-1 invisible select-none">Mengetahui,</p>
              <p>Ketua RT,</p>
              <div className="min-h-[68px]" />
              <NamaTandaTangan />
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (templateId === 'tpl-panduan-formulir-adminduk') {
    return (
      <article className="dokumen-surat-resmi space-y-4">
        <header className="border-b border-black pb-3 text-center leading-[1.35]">
          <h3 className="text-[13pt] font-bold uppercase tracking-[0.02em]">
            LEMBAR PERSIAPAN PENGISIAN FORMULIR RESMI
          </h3>
          <p className="text-[11.5pt] font-bold">
            Formulir:{' '}
            <NilaiTeks
              nilai={v.jenis_form}
              placeholder="F-1.03 (Pindah) / F-2.01 (Kelahiran atau Kematian)"
            />
          </p>
        </header>

        <table className="w-full border-collapse leading-[1.4]">
          <tbody>
            <BarisIdentitas
              label="Wilayah Layanan"
              nilai={v.kecamatan ? `Kecamatan ${v.kecamatan}, Kota Malang` : ''}
              placeholder="Kecamatan [Kecamatan di Kota Malang], Kota Malang"
            />
            <BarisIdentitas
              label="Portal Pengajuan"
              nilai="https://dispendukcapil.malangkota.go.id (SIAPEL)"
              placeholder="https://dispendukcapil.malangkota.go.id (SIAPEL)"
            />
          </tbody>
        </table>

        <div className="pt-1">
          <p className="font-bold">Checklist Sebelum Mengunggah Berkas:</p>
          <ul className="mt-2 space-y-2 pl-1">
            <li className="flex items-start gap-2.5 text-justify">
              <span className="mt-0.5 inline-block shrink-0" aria-hidden="true">
                &#9744;
              </span>
              <span>
                Pastikan foto atau hasil pindai (scan) dokumen asli terbaca
                jelas, tegak, dan tidak terpotong.
              </span>
            </li>
            <li className="flex items-start gap-2.5 text-justify">
              <span className="mt-0.5 inline-block shrink-0" aria-hidden="true">
                &#9744;
              </span>
              <span>
                Siapkan data 2 orang saksi (Nama dan NIK pada formulir resmi)
                untuk pencatatan Akta Kelahiran atau Akta Kematian.
              </span>
            </li>
            <li className="flex items-start gap-2.5 text-justify">
              <span className="mt-0.5 inline-block shrink-0" aria-hidden="true">
                &#9744;
              </span>
              <span>
                Siapkan alamat email dan nomor ponsel aktif untuk menerima
                tautan unduh PDF bertanda tangan elektronik (TTE).
              </span>
            </li>
            <li className="flex items-start gap-2.5 text-justify">
              <span className="mt-0.5 inline-block shrink-0" aria-hidden="true">
                &#9744;
              </span>
              <span>
                Catatan kelengkapan berkas:{' '}
                <NilaiTeks
                  nilai={v.catatan_berkas}
                  placeholder="Simpan nomor resi pengajuan SIAPEL setelah submit."
                />
              </span>
            </li>
          </ul>
        </div>
      </article>
    );
  }

  return (
    <pre className="dokumen-surat-resmi whitespace-pre-wrap">{fallbackText}</pre>
  );
}
