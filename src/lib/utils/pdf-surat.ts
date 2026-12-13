// src/lib/utils/pdf-surat.ts

type PdfFontKey = 'F1' | 'F2' | 'F3';

const PAGE_WIDTH = 595.28; // A4 width in pt (210mm)
const PAGE_HEIGHT = 841.89; // A4 height in pt (297mm)
const MARGIN_LEFT = 85.04; // 30mm
const MARGIN_RIGHT = 70.87; // 25mm
const MARGIN_TOP = 70.87; // 25mm
const MARGIN_BOTTOM = 70.87; // 25mm
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

function sanitizeWinAnsi(input: string): string {
  return input
    .replace(/\u2014|\u2013/g, '-')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201c|\u201d/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00a0/g, ' ')
    .replace(/[^\x20-\x7e\x0a]/g, '');
}

function escapePdfString(text: string): string {
  return sanitizeWinAnsi(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function charWidthUnits(ch: string): number {
  if (ch === ' ') return 250;
  if ('ilIjt.,:;\'!|'.includes(ch)) return 278;
  if ('fr()[]/-'.includes(ch)) return 333;
  if ('Jcsz'.includes(ch)) return 444;
  if ('mw'.includes(ch)) return 778;
  if ('MW'.includes(ch)) return 889;
  if ('ABCDEFGHKNOPQRSTUVXYZ'.includes(ch)) return 690;
  if ('0123456789'.includes(ch)) return 500;
  return 500;
}

function measureTextWidth(
  text: string,
  fontSize: number,
  font: PdfFontKey
): number {
  const clean = sanitizeWinAnsi(text);
  let total = 0;
  for (let i = 0; i < clean.length; i += 1) {
    total += charWidthUnits(clean[i]);
  }
  const boldFactor = font === 'F2' ? 1.04 : 1.0;
  return (total / 1000) * fontSize * boldFactor;
}

function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  font: PdfFontKey
): string[] {
  const clean = sanitizeWinAnsi(text);
  const rawParagraphs = clean.split('\n');
  const result: string[] = [];

  for (const para of rawParagraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      result.push('');
      continue;
    }

    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`;
      if (measureTextWidth(candidate, fontSize, font) <= maxWidth) {
        current = candidate;
      } else {
        result.push(current);
        current = words[i];
      }
    }
    result.push(current);
  }

  return result;
}

class PdfSuratBuilder {
  private pages: string[][] = [[]];
  private y = PAGE_HEIGHT - MARGIN_TOP;

  private get ops(): string[] {
    return this.pages[this.pages.length - 1];
  }

  private ensureSpace(neededPt: number): void {
    if (this.y - neededPt < MARGIN_BOTTOM) {
      this.pages.push([]);
      this.y = PAGE_HEIGHT - MARGIN_TOP;
    }
  }

  public addSpace(pt: number): void {
    this.y -= pt;
  }

  public drawTextAt(
    text: string,
    x: number,
    y: number,
    font: PdfFontKey = 'F1',
    size = 12
  ): void {
    this.ops.push(
      `BT /${font} ${size.toFixed(2)} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(
        2
      )} Tm (${escapePdfString(text)}) Tj ET`
    );
  }

  public drawCenteredLine(
    text: string,
    opts?: {
      font?: PdfFontKey;
      size?: number;
      underline?: boolean;
      spaceAfter?: number;
    }
  ): void {
    const font = opts?.font ?? 'F2';
    const size = opts?.size ?? 13;
    const spaceAfter = opts?.spaceAfter ?? 6;
    const lines = wrapText(text, CONTENT_WIDTH, size, font);
    const lineHeight = size * 1.35;

    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      this.ensureSpace(lineHeight);
      const w = measureTextWidth(line, size, font);
      const x = MARGIN_LEFT + Math.max(0, (CONTENT_WIDTH - w) / 2);
      this.drawTextAt(line, x, this.y, font, size);

      if (opts?.underline && idx === lines.length - 1) {
        const uy = this.y - 2.5;
        this.ops.push(
          `q 0.8 w ${x.toFixed(2)} ${uy.toFixed(2)} m ${(x + w).toFixed(
            2
          )} ${uy.toFixed(2)} l S Q`
        );
      }
      this.y -= lineHeight;
    }

    this.y -= spaceAfter;
  }

  public drawDoubleRule(spaceAfter = 14): void {
    this.ensureSpace(10);
    const x1 = MARGIN_LEFT;
    const x2 = PAGE_WIDTH - MARGIN_RIGHT;
    const y1 = this.y;
    const y2 = this.y - 2.8;
    this.ops.push(
      `q 1.8 w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y1.toFixed(
        2
      )} l S 0.6 w ${x1.toFixed(2)} ${y2.toFixed(2)} m ${x2.toFixed(
        2
      )} ${y2.toFixed(2)} l S Q`
    );
    this.y -= spaceAfter;
  }

  public drawSingleRule(spaceAfter = 14): void {
    this.ensureSpace(8);
    const x1 = MARGIN_LEFT;
    const x2 = PAGE_WIDTH - MARGIN_RIGHT;
    this.ops.push(
      `q 0.9 w ${x1.toFixed(2)} ${this.y.toFixed(2)} m ${x2.toFixed(
        2
      )} ${this.y.toFixed(2)} l S Q`
    );
    this.y -= spaceAfter;
  }

  public drawParagraph(
    text: string,
    opts?: {
      font?: PdfFontKey;
      size?: number;
      indent?: number;
      lineHeightFactor?: number;
      spaceAfter?: number;
    }
  ): void {
    const font = opts?.font ?? 'F1';
    const size = opts?.size ?? 12;
    const indent = opts?.indent ?? 0;
    const lineHeight = size * (opts?.lineHeightFactor ?? 1.5);
    const spaceAfter = opts?.spaceAfter ?? 8;
    const maxW = CONTENT_WIDTH - indent;
    const lines = wrapText(text, maxW, size, font);

    for (const line of lines) {
      this.ensureSpace(lineHeight);
      if (line.length > 0) {
        this.drawTextAt(line, MARGIN_LEFT + indent, this.y, font, size);
      }
      this.y -= lineHeight;
    }

    this.y -= spaceAfter;
  }

  public drawIdentityRows(
    rows: Array<{ label: string; value: string }>,
    labelWidth = 148
  ): void {
    const size = 12;
    const lineHeight = size * 1.4;
    const colonX = MARGIN_LEFT + labelWidth;
    const valueX = colonX + 12;
    const valueMaxWidth = PAGE_WIDTH - MARGIN_RIGHT - valueX;

    for (const row of rows) {
      const wrapped = wrapText(row.value, valueMaxWidth, size, 'F1');
      this.ensureSpace(wrapped.length * lineHeight);

      this.drawTextAt(row.label, MARGIN_LEFT, this.y, 'F1', size);
      this.drawTextAt(':', colonX, this.y, 'F1', size);

      for (let i = 0; i < wrapped.length; i += 1) {
        this.drawTextAt(wrapped[i], valueX, this.y, 'F1', size);
        this.y -= lineHeight;
      }
    }

    this.y -= 8;
  }

  public drawChecklistItem(text: string): void {
    const size = 12;
    const lineHeight = size * 1.45;
    const boxSize = 8;
    const textX = MARGIN_LEFT + 18;
    const maxW = PAGE_WIDTH - MARGIN_RIGHT - textX;
    const lines = wrapText(text, maxW, size, 'F1');

    this.ensureSpace(lines.length * lineHeight + 4);

    // Gambar kotak centang vektor di baris pertama
    const boxY = this.y + 1;
    this.ops.push(
      `q 0.8 w ${MARGIN_LEFT.toFixed(2)} ${boxY.toFixed(2)} ${boxSize.toFixed(
        2
      )} ${boxSize.toFixed(2)} re S Q`
    );

    for (const line of lines) {
      this.drawTextAt(line, textX, this.y, 'F1', size);
      this.y -= lineHeight;
    }
    this.y -= 4;
  }

  public drawMateraiBox(centerX: number, topY: number): void {
    const w = 84;
    const h = 44;
    const x = centerX - w / 2;
    const y = topY - h;

    this.ops.push(
      `q 0.6 w [3 2] 0 d ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(
        2
      )} ${h.toFixed(2)} re S Q`
    );

    const t1 = 'Meterai';
    const t2 = 'Rp 10.000';
    const w1 = measureTextWidth(t1, 9, 'F1');
    const w2 = measureTextWidth(t2, 9, 'F2');
    this.drawTextAt(t1, centerX - w1 / 2, y + 26, 'F1', 9);
    this.drawTextAt(t2, centerX - w2 / 2, y + 13, 'F2', 9);
  }

  public drawCenteredInColumn(
    text: string,
    centerX: number,
    y: number,
    font: PdfFontKey = 'F1',
    size = 12
  ): void {
    const w = measureTextWidth(text, size, font);
    this.drawTextAt(text, centerX - w / 2, y, font, size);
  }

  public drawTwoColumnSignature(opts: {
    leftTitleLines: string[];
    leftName?: string;
    leftMaterai?: boolean;
    rightDateLine?: string;
    rightTitleLines: string[];
    rightName?: string;
    rightMaterai?: boolean;
  }): void {
    this.ensureSpace(145);

    const colWidth = CONTENT_WIDTH / 2;
    const leftCenter = MARGIN_LEFT + colWidth / 2;
    const rightCenter = MARGIN_LEFT + colWidth + colWidth / 2;
    const startY = this.y;
    const lineH = 16;

    let yCursor = startY;
    if (opts.rightDateLine) {
      this.drawCenteredInColumn(opts.rightDateLine, rightCenter, yCursor, 'F1', 12);
      yCursor -= lineH + 2;
    }

    const maxTitles = Math.max(
      opts.leftTitleLines.length,
      opts.rightTitleLines.length
    );
    for (let i = 0; i < maxTitles; i += 1) {
      if (opts.leftTitleLines[i]) {
        this.drawCenteredInColumn(
          opts.leftTitleLines[i],
          leftCenter,
          yCursor,
          'F1',
          12
        );
      }
      if (opts.rightTitleLines[i]) {
        this.drawCenteredInColumn(
          opts.rightTitleLines[i],
          rightCenter,
          yCursor,
          'F1',
          12
        );
      }
      yCursor -= lineH;
    }

    const boxTopY = yCursor - 6;
    if (opts.leftMaterai) {
      this.drawMateraiBox(leftCenter, boxTopY);
    }
    if (opts.rightMaterai) {
      this.drawMateraiBox(rightCenter, boxTopY);
    }

    const nameY = boxTopY - 62;
    const leftDisplay = opts.leftName?.trim()
      ? `( ${opts.leftName.trim()} )`
      : '( ........................................ )';
    const rightDisplay = opts.rightName?.trim()
      ? `( ${opts.rightName.trim()} )`
      : '( ........................................ )';

    this.drawCenteredInColumn(
      leftDisplay,
      leftCenter,
      nameY,
      opts.leftName?.trim() ? 'F2' : 'F1',
      12
    );
    this.drawCenteredInColumn(
      rightDisplay,
      rightCenter,
      nameY,
      opts.rightName?.trim() ? 'F2' : 'F1',
      12
    );

    this.y = nameY - 22;
  }

  public drawRightSignature(opts: {
    dateLine: string;
    titleLine: string;
    name?: string;
    subtitle?: string;
    materai?: boolean;
  }): void {
    this.ensureSpace(140);

    const colWidth = CONTENT_WIDTH / 2;
    const rightCenter = MARGIN_LEFT + colWidth + colWidth / 2;
    let yCursor = this.y;

    this.drawCenteredInColumn(opts.dateLine, rightCenter, yCursor, 'F1', 12);
    yCursor -= 18;
    this.drawCenteredInColumn(opts.titleLine, rightCenter, yCursor, 'F1', 12);

    const boxTopY = yCursor - 14;
    if (opts.materai) {
      this.drawMateraiBox(rightCenter, boxTopY);
    }

    const nameY = boxTopY - 62;
    if (opts.subtitle) {
      this.drawCenteredInColumn(opts.subtitle, rightCenter, nameY, 'F3', 10.5);
    } else {
      const display = opts.name?.trim()
        ? `( ${opts.name.trim()} )`
        : '( ........................................ )';
      this.drawCenteredInColumn(
        display,
        rightCenter,
        nameY,
        opts.name?.trim() ? 'F2' : 'F1',
        12
      );
    }

    this.y = nameY - 24;
  }

  public getCurrentY(): number {
    return this.y;
  }

  public build(): Uint8Array {
    const encoder = new TextEncoder();
    const objects: string[] = [];

    // Object 1: Catalog
    objects.push('<< /Type /Catalog /Pages 2 0 R >>');

    // Placeholder Object 2: Pages (diisi setelah mengetahui ID halaman)
    objects.push('');

    // Object 3, 4, 5: Standard 14 Fonts (Times New Roman equivalents)
    objects.push(
      '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>'
    );
    objects.push(
      '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>'
    );
    objects.push(
      '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>'
    );

    const pageObjNumbers: number[] = [];

    for (const pageOps of this.pages) {
      const streamData = pageOps.join('\n');
      const streamLength = encoder.encode(streamData).length;
      const contentObjNum = objects.length + 1;
      objects.push(
        `<< /Length ${streamLength} >>\nstream\n${streamData}\nendstream`
      );

      const pageObjNum = objects.length + 1;
      pageObjNumbers.push(pageObjNum);
      objects.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH.toFixed(
          2
        )} ${PAGE_HEIGHT.toFixed(
          2
        )}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjNum} 0 R >>`
      );
    }

    const kidsRef = pageObjNumbers.map((n) => `${n} 0 R`).join(' ');
    objects[1] = `<< /Type /Pages /Kids [${kidsRef}] /Count ${pageObjNumbers.length} >>`;

    const chunks: Uint8Array[] = [];
    const offsets: number[] = [0];
    let byteOffset = 0;

    const pushText = (str: string) => {
      const bytes = encoder.encode(str);
      chunks.push(bytes);
      byteOffset += bytes.length;
    };

    pushText('%PDF-1.4\n');

    for (let i = 0; i < objects.length; i += 1) {
      offsets.push(byteOffset);
      pushText(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
    }

    const xrefOffset = byteOffset;
    pushText(`xref\n0 ${objects.length + 1}\n`);
    pushText('0000000000 65535 f \n');
    for (let i = 1; i <= objects.length; i += 1) {
      pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }

    pushText(
      `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
    );

    const merged = new Uint8Array(byteOffset);
    let pos = 0;
    for (const chunk of chunks) {
      merged.set(chunk, pos);
      pos += chunk.length;
    }

    return merged;
  }
}

export function buatPdfSuratResmi(
  templateId: string,
  values: Record<string, string>,
  fallbackText: string
): Uint8Array {
  const pdf = new PdfSuratBuilder();
  const v = values;

  if (templateId === 'tpl-surat-kuasa') {
    pdf.drawCenteredLine('SURAT KUASA PENGURUSAN ADMINISTRASI KEPENDUDUKAN', {
      font: 'F2',
      size: 13,
      underline: true,
      spaceAfter: 16,
    });

    pdf.drawParagraph('Yang bertanda tangan di bawah ini:', { spaceAfter: 6 });
    pdf.drawIdentityRows([
      { label: 'Nama Lengkap', value: v.pemberi_nama?.trim() || '[Nama Pemberi Kuasa]' },
      { label: 'Alamat', value: v.pemberi_alamat?.trim() || '[Alamat Domisili di Kota Malang]' },
    ]);
    pdf.drawParagraph('Selanjutnya disebut sebagai PEMBERI KUASA.', { spaceAfter: 10 });

    pdf.drawParagraph('Dengan ini memberikan kuasa sepenuhnya kepada:', { spaceAfter: 6 });
    pdf.drawIdentityRows([
      { label: 'Nama Lengkap', value: v.penerima_nama?.trim() || '[Nama Penerima Kuasa]' },
      { label: 'Hubungan Keluarga', value: v.hubungan?.trim() || '[Hubungan Keluarga]' },
    ]);
    pdf.drawParagraph('Selanjutnya disebut sebagai PENERIMA KUASA.', { spaceAfter: 10 });

    pdf.drawParagraph(
      'Untuk mengurus, menyerahkan berkas persyaratan, serta mengambil dokumen hasil layanan administrasi kependudukan berupa:',
      { spaceAfter: 6 }
    );
    pdf.drawParagraph(
      v.keperluan?.trim() || '[Sebutkan jenis layanan, misal: Akta Kematian dan Pembaruan KK]',
      { font: 'F2', indent: 20, spaceAfter: 8 }
    );
    pdf.drawParagraph(
      'di Dinas Kependudukan dan Pencatatan Sipil (Dispendukcapil) Kota Malang / Kecamatan terkait.',
      { spaceAfter: 10 }
    );
    pdf.drawParagraph(
      'Demikian surat kuasa ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.',
      { spaceAfter: 20 }
    );

    pdf.drawTwoColumnSignature({
      leftTitleLines: ['Penerima Kuasa,'],
      leftName: v.penerima_nama,
      rightDateLine: 'Kota Malang, .............................. 2026',
      rightTitleLines: ['Pemberi Kuasa,'],
      rightName: v.pemberi_nama,
      rightMaterai: true,
    });

    return pdf.build();
  }

  if (templateId === 'tpl-ahli-waris') {
    pdf.drawCenteredLine('SURAT PERNYATAAN AHLI WARIS', {
      font: 'F2',
      size: 13,
      underline: true,
      spaceAfter: 16,
    });

    pdf.drawParagraph(
      'Kami yang bertanda tangan di bawah ini adalah para ahli waris yang sah dari almarhum / almarhumah:',
      { spaceAfter: 6 }
    );
    pdf.drawIdentityRows([
      { label: 'Nama Lengkap', value: v.nama_almarhum?.trim() || '[Nama Almarhum / Almarhumah]' },
      { label: 'Tanggal Meninggal', value: v.tanggal_wafat?.trim() || '[Tanggal Wafat]' },
      { label: 'Alamat Terakhir', value: v.alamat_akhir?.trim() || '[Alamat Terakhir di Kota Malang]' },
    ]);

    pdf.drawParagraph(
      'Menyatakan dengan sesungguhnya bahwa ahli waris yang sah dari almarhum / almarhumah tersebut di atas adalah:',
      { spaceAfter: 6 }
    );
    pdf.drawParagraph(
      v.daftar_waris?.trim() || '1. [Nama Istri / Suami]\n2. [Nama Anak Kandung]',
      { indent: 20, spaceAfter: 10 }
    );
    pdf.drawParagraph(
      'Surat pernyataan ini dibuat dengan penuh kesadaran tanpa paksaan dari pihak mana pun untuk keperluan administrasi klaim jaminan kematian, pensiun terusan, atau perbankan. Apabila di kemudian hari pernyataan ini tidak benar, kami bersedia menanggung segala akibat hukumnya.',
      { spaceAfter: 16 }
    );

    pdf.drawRightSignature({
      dateLine: 'Kota Malang, .............................. 2026',
      titleLine: 'Para Ahli Waris,',
      materai: true,
      subtitle: '(Tanda tangan & nama terang seluruh ahli waris)',
    });

    pdf.drawCenteredLine('Mengetahui / Membenarkan:', {
      font: 'F2',
      size: 12,
      spaceAfter: 10,
    });

    pdf.drawTwoColumnSignature({
      leftTitleLines: ['Ketua RT / RW,'],
      rightTitleLines: ['Lurah Setempat,'],
    });

    return pdf.build();
  }

  if (templateId === 'tpl-sptjm-kematian') {
    pdf.drawCenteredLine('SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)', {
      font: 'F2',
      size: 13,
      spaceAfter: 2,
    });
    pdf.drawCenteredLine('KEBENARAN DATA KEMATIAN', {
      font: 'F2',
      size: 12.5,
      underline: true,
      spaceAfter: 16,
    });

    pdf.drawParagraph('Saya yang bertanda tangan di bawah ini:', { spaceAfter: 6 });
    pdf.drawIdentityRows([
      { label: 'Nama Lengkap', value: v.pelapor_nama?.trim() || '[Nama Pelapor]' },
      { label: 'Alamat', value: v.pelapor_alamat?.trim() || '[Alamat Pelapor di Kota Malang]' },
    ]);

    pdf.drawParagraph('Menyatakan dengan sebenarnya bahwa:', { spaceAfter: 6 });
    pdf.drawIdentityRows([
      { label: 'Nama Almarhum', value: v.almarhum_nama?.trim() || '[Nama Almarhum / Almarhumah]' },
      { label: 'Tanggal Meninggal', value: v.tanggal_wafat?.trim() || '[Tanggal Meninggal Dunia]' },
    ]);

    pdf.drawParagraph(
      'Demikian surat pernyataan ini saya buat dengan sebenar-benarnya sebagai pelengkap pencatatan kematian di Dinas Kependudukan dan Pencatatan Sipil Kota Malang. Apabila di kemudian hari pernyataan ini tidak benar, saya bersedia diproses sesuai ketentuan peraturan perundang-undangan yang berlaku.',
      { spaceAfter: 20 }
    );

    pdf.drawTwoColumnSignature({
      leftTitleLines: ['Saksi I,'],
      rightDateLine: 'Kota Malang, .............................. 2026',
      rightTitleLines: ['Yang Membuat Pernyataan,'],
      rightName: v.pelapor_nama,
      rightMaterai: true,
    });

    const colWidth = CONTENT_WIDTH / 2;
    const leftCenter = MARGIN_LEFT + colWidth / 2;
    const ySaksi2 = pdf.getCurrentY();
    pdf.drawCenteredInColumn('Saksi II,', leftCenter, ySaksi2, 'F1', 12);
    pdf.drawCenteredInColumn(
      '( ........................................ )',
      leftCenter,
      ySaksi2 - 58,
      'F1',
      12
    );

    return pdf.build();
  }

  if (templateId === 'tpl-izin-tumpang-kk') {
    pdf.drawCenteredLine(
      'SURAT PERNYATAAN TIDAK KEBERATAN MENUMPANG KARTU KELUARGA',
      {
        font: 'F2',
        size: 13,
        underline: true,
        spaceAfter: 16,
      }
    );

    pdf.drawParagraph('Saya yang bertanda tangan di bawah ini:', { spaceAfter: 6 });
    pdf.drawIdentityRows(
      [
        {
          label: 'Nama Pemilik / Kepala KK',
          value: v.pemilik_nama?.trim() || '[Nama Pemilik Rumah / Kepala KK Tujuan]',
        },
        {
          label: 'Alamat Lengkap',
          value: v.alamat_tujuan?.trim() || '[Alamat Lengkap di Kota Malang]',
        },
      ],
      165
    );

    pdf.drawParagraph(
      'Dengan ini menyatakan TIDAK KEBERATAN atas penggunaan alamat rumah dan penumpangan dalam Kartu Keluarga (KK) saya oleh:',
      { spaceAfter: 6 }
    );
    pdf.drawIdentityRows(
      [
        {
          label: 'Nama Pemohon',
          value: v.pendatang_nama?.trim() || '[Nama Warga Pemohon]',
        },
      ],
      165
    );

    pdf.drawParagraph(
      'Surat pernyataan ini dibuat dengan sebenarnya untuk keperluan pendaftaran perpindahan penduduk dan pembaruan Kartu Keluarga di Dinas Kependudukan dan Pencatatan Sipil Kota Malang.',
      { spaceAfter: 20 }
    );

    pdf.drawRightSignature({
      dateLine: 'Kota Malang, .............................. 2026',
      titleLine: 'Yang Menyatakan,',
      name: v.pemilik_nama,
      materai: true,
    });

    return pdf.build();
  }

  if (templateId === 'tpl-pengantar-rt-rw') {
    pdf.drawCenteredLine('PENGURUS RUKUN TETANGGA / RUKUN WARGA', {
      font: 'F2',
      size: 12,
      spaceAfter: 1,
    });
    pdf.drawCenteredLine(
      (v.rt_rw?.trim() || '[RT / RW, KELURAHAN, KOTA MALANG]').toUpperCase(),
      {
        font: 'F2',
        size: 11.5,
        spaceAfter: 1,
      }
    );
    pdf.drawCenteredLine('KOTA MALANG', {
      font: 'F1',
      size: 10.5,
      spaceAfter: 6,
    });
    pdf.drawDoubleRule(16);

    pdf.drawCenteredLine('SURAT PENGANTAR', {
      font: 'F2',
      size: 13,
      underline: true,
      spaceAfter: 2,
    });
    pdf.drawCenteredLine('Nomor: ........ / RT-RW / ........ / 2026', {
      font: 'F1',
      size: 11,
      spaceAfter: 16,
    });

    pdf.drawParagraph(
      'Yang bertanda tangan di bawah ini Ketua RT / RW menerangkan bahwa:',
      { spaceAfter: 6 }
    );
    pdf.drawIdentityRows([
      { label: 'Nama Pemohon', value: v.pemohon?.trim() || '[Nama Pemohon]' },
      {
        label: 'Wilayah Domisili',
        value: v.rt_rw?.trim() || '[RT / RW / Kelurahan, Kota Malang]',
      },
      {
        label: 'Keperluan',
        value:
          v.keperluan?.trim() ||
          '[Pengurusan Surat Keterangan di Kelurahan Kota Malang]',
      },
    ]);

    pdf.drawParagraph(
      'Adalah benar warga yang berdomisili di lingkungan kami dan memerlukan surat keterangan lanjutan dari Kantor Kelurahan setempat sesuai keperluan tersebut di atas.',
      { spaceAfter: 10 }
    );
    pdf.drawParagraph(
      'Demikian surat pengantar ini dibuat untuk dipergunakan sebagaimana mestinya.',
      { spaceAfter: 20 }
    );

    pdf.drawTwoColumnSignature({
      leftTitleLines: ['Mengetahui,', 'Ketua RW,'],
      rightDateLine: 'Kota Malang, .............................. 2026',
      rightTitleLines: ['', 'Ketua RT,'],
    });

    return pdf.build();
  }

  if (templateId === 'tpl-panduan-formulir-adminduk') {
    pdf.drawCenteredLine('LEMBAR PERSIAPAN PENGISIAN FORMULIR RESMI', {
      font: 'F2',
      size: 13,
      spaceAfter: 2,
    });
    pdf.drawCenteredLine(
      `Formulir: ${
        v.jenis_form?.trim() || 'F-1.03 (Pindah) / F-2.01 (Kelahiran atau Kematian)'
      }`,
      {
        font: 'F2',
        size: 11.5,
        spaceAfter: 8,
      }
    );
    pdf.drawSingleRule(16);

    pdf.drawIdentityRows([
      {
        label: 'Wilayah Layanan',
        value: v.kecamatan?.trim()
          ? `Kecamatan ${v.kecamatan.trim()}, Kota Malang`
          : 'Kecamatan [Kecamatan di Kota Malang], Kota Malang',
      },
      {
        label: 'Portal Pengajuan',
        value: 'https://dispendukcapil.malangkota.go.id (SIAPEL)',
      },
    ]);

    pdf.drawParagraph('Checklist Sebelum Mengunggah Berkas:', {
      font: 'F2',
      spaceAfter: 6,
    });
    pdf.drawChecklistItem(
      'Pastikan foto atau hasil pindai (scan) dokumen asli terbaca jelas, tegak, dan tidak terpotong.'
    );
    pdf.drawChecklistItem(
      'Siapkan data 2 orang saksi (Nama dan NIK pada formulir resmi) untuk pencatatan Akta Kelahiran atau Akta Kematian.'
    );
    pdf.drawChecklistItem(
      'Siapkan alamat email dan nomor ponsel aktif untuk menerima tautan unduh PDF bertanda tangan elektronik (TTE).'
    );
    pdf.drawChecklistItem(
      `Catatan kelengkapan berkas: ${
        v.catatan_berkas?.trim() ||
        'Simpan nomor resi pengajuan SIAPEL setelah submit.'
      }`
    );

    return pdf.build();
  }

  pdf.drawParagraph(fallbackText, { spaceAfter: 8 });
  return pdf.build();
}
