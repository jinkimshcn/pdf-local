import {
  PDFDocument,
  PDFDict,
  PDFName,
  StandardFonts,
  degrees,
  rgb
} from 'pdf-lib';

export const PAGE_SIZES = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 }
};

export const METADATA_FIELDS = [
  'Title',
  'Author',
  'Subject',
  'Creator',
  'Producer',
  'Keywords',
  'CreationDate',
  'ModificationDate'
];

function toUint8(bytes) {
  if (bytes instanceof Uint8Array) {
    return bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
      ? bytes
      : new Uint8Array(bytes);
  }
  if (bytes instanceof ArrayBuffer) return new Uint8Array(bytes);
  if (ArrayBuffer.isView(bytes)) return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength).slice();
  throw new Error('Expected PDF bytes');
}

export async function loadPdf(bytes) {
  return PDFDocument.load(toUint8(bytes), {
    ignoreEncryption: false,
    updateMetadata: false
  });
}

export async function inspectPdf(bytes) {
  const pdf = await loadPdf(bytes);
  const pages = pdf.getPages().map((page, index) => {
    const { width, height } = page.getSize();
    return {
      index,
      pageNumber: index + 1,
      width,
      height,
      rotation: page.getRotation().angle
    };
  });
  return {
    pageCount: pdf.getPageCount(),
    pages,
    metadata: readMetadata(pdf)
  };
}

export function readMetadata(pdf) {
  const keywords = pdf.getKeywords();
  return {
    Title: pdf.getTitle() || '',
    Author: pdf.getAuthor() || '',
    Subject: pdf.getSubject() || '',
    Creator: pdf.getCreator() || '',
    Producer: pdf.getProducer() || '',
    Keywords: Array.isArray(keywords) ? keywords.join(', ') : keywords || '',
    CreationDate: pdf.getCreationDate() ? pdf.getCreationDate().toISOString() : '',
    ModificationDate: pdf.getModificationDate() ? pdf.getModificationDate().toISOString() : ''
  };
}

export async function mergePdfs(pdfByteList) {
  if (!Array.isArray(pdfByteList) || pdfByteList.length < 1) {
    throw new Error('Need at least one PDF to merge');
  }
  const out = await PDFDocument.create();
  for (const bytes of pdfByteList) {
    const src = await loadPdf(bytes);
    const copied = await out.copyPages(src, src.getPageIndices());
    copied.forEach((page) => out.addPage(page));
  }
  return out.save({ updateMetadata: false });
}

export async function extractPages(bytes, pageNumbers) {
  const src = await loadPdf(bytes);
  const count = src.getPageCount();
  if (!pageNumbers.length) throw new Error('No pages selected');
  const indices = pageNumbers.map((page) => {
    if (!Number.isInteger(page) || page < 1 || page > count) {
      throw new Error(`Page ${page} is out of range`);
    }
    return page - 1;
  });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((page) => out.addPage(page));
  return out.save({ updateMetadata: false });
}

export async function deletePages(bytes, pageNumbers) {
  const src = await loadPdf(bytes);
  const count = src.getPageCount();
  const remove = new Set(pageNumbers);
  const keep = [];
  for (let page = 1; page <= count; page += 1) {
    if (!remove.has(page)) keep.push(page);
  }
  if (!keep.length) throw new Error('Cannot delete every page');
  return extractPages(bytes, keep);
}

export async function splitEveryPage(bytes) {
  const src = await loadPdf(bytes);
  const pages = [];
  for (let index = 0; index < src.getPageCount(); index += 1) {
    const out = await PDFDocument.create();
    const [copied] = await out.copyPages(src, [index]);
    out.addPage(copied);
    pages.push({
      pageNumber: index + 1,
      bytes: await out.save({ updateMetadata: false })
    });
  }
  return pages;
}

export async function organizePdf(bytes, order) {
  const src = await loadPdf(bytes);
  const count = src.getPageCount();
  if (!Array.isArray(order) || order.length !== count) {
    throw new Error('Page order must include every page');
  }
  const seen = new Set();
  const indices = order.map((item) => {
    const index = item.index;
    if (!Number.isInteger(index) || index < 0 || index >= count || seen.has(index)) {
      throw new Error('Invalid page order');
    }
    seen.add(index);
    return index;
  });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((page, i) => {
    const rotation = ((Number(order[i].rotation) || 0) % 360 + 360) % 360;
    page.setRotation(degrees(rotation));
    out.addPage(page);
  });
  return out.save({ updateMetadata: false });
}

export function detectImageKind(bytes, mime = '') {
  const data = toUint8(bytes);
  const type = String(mime || '').toLowerCase();
  if (type.includes('png') || (data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47)) {
    return 'png';
  }
  if (type.includes('jpeg') || type.includes('jpg') || (data[0] === 0xff && data[1] === 0xd8)) {
    return 'jpg';
  }
  if (
    type.includes('webp') ||
    (data[0] === 0x52 && data[1] === 0x49 && data[2] === 0x46 && data[3] === 0x46 && data[8] === 0x57 && data[9] === 0x45 && data[10] === 0x42 && data[11] === 0x50)
  ) {
    return 'webp';
  }
  return null;
}

function mmToPt(mm) {
  return Number(mm) * 2.834645669;
}

export async function imagesToPdf(images, options = {}) {
  if (!Array.isArray(images) || !images.length) {
    throw new Error('Need at least one image');
  }
  const pageSize = options.pageSize || 'a4';
  const margin = mmToPt(options.marginMm ?? 10);
  const out = await PDFDocument.create();

  for (const image of images) {
    const kind = image.kind || detectImageKind(image.bytes, image.mime);
    if (kind !== 'png' && kind !== 'jpg') {
      throw new Error('Images to PDF accepts PNG or JPEG bytes');
    }
    const embedded = kind === 'png' ? await out.embedPng(toUint8(image.bytes)) : await out.embedJpg(toUint8(image.bytes));
    const imgW = embedded.width;
    const imgH = embedded.height;

    let pageW;
    let pageH;
    if (pageSize === 'fit') {
      pageW = imgW + margin * 2;
      pageH = imgH + margin * 2;
    } else {
      const size = PAGE_SIZES[pageSize] || PAGE_SIZES.a4;
      pageW = size.width;
      pageH = size.height;
    }

    const page = out.addPage([pageW, pageH]);
    const maxW = Math.max(1, pageW - margin * 2);
    const maxH = Math.max(1, pageH - margin * 2);
    const scale = pageSize === 'fit' ? 1 : Math.min(maxW / imgW, maxH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;
    page.drawImage(embedded, { x, y, width: drawW, height: drawH });
  }

  return out.save({ updateMetadata: false });
}

function wipeInfoDict(pdf) {
  const infoRef = pdf.context.trailerInfo.Info;
  if (!infoRef) return;
  const info = pdf.context.lookup(infoRef);
  if (!(info instanceof PDFDict)) return;
  for (const key of [...info.keys()]) info.delete(key);
}

export async function stripMetadata(bytes) {
  const pdf = await loadPdf(bytes);
  wipeInfoDict(pdf);
  if (pdf.catalog.has(PDFName.of('Metadata'))) {
    pdf.catalog.delete(PDFName.of('Metadata'));
  }
  pdf.setTitle('');
  pdf.setAuthor('');
  pdf.setSubject('');
  pdf.setKeywords([]);
  pdf.setCreator('');
  pdf.setProducer('');
  return pdf.save({ updateMetadata: false });
}

function pageNumberLabel(format, page, total) {
  if (format === 'page') return `Page ${page}`;
  return `${page} / ${total}`;
}

function numberPosition(position, pageW, pageH, textWidth, fontSize) {
  const pad = 28;
  switch (position) {
    case 'bottom-left':
      return { x: pad, y: pad };
    case 'bottom-right':
      return { x: pageW - pad - textWidth, y: pad };
    case 'top-left':
      return { x: pad, y: pageH - pad - fontSize };
    case 'top-right':
      return { x: pageW - pad - textWidth, y: pageH - pad - fontSize };
    case 'top-center':
      return { x: (pageW - textWidth) / 2, y: pageH - pad - fontSize };
    case 'bottom-center':
    default:
      return { x: (pageW - textWidth) / 2, y: pad };
  }
}

export async function stampPageNumbers(bytes, options = {}) {
  const pdf = await loadPdf(bytes);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontSize = Math.min(36, Math.max(8, Number(options.fontSize) || 11));
  const format = options.format === 'page' ? 'page' : 'slash';
  const position = options.position || 'bottom-center';
  const pages = pdf.getPages();
  const total = pages.length;

  pages.forEach((page, index) => {
    const label = pageNumberLabel(format, index + 1, total);
    const textWidth = font.widthOfTextAtSize(label, fontSize);
    const { width, height } = page.getSize();
    const { x, y } = numberPosition(position, width, height, textWidth, fontSize);
    page.drawText(label, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.15, 0.15, 0.18)
    });
  });

  return pdf.save({ updateMetadata: false });
}

export async function cleanPdf(bytes, options = {}) {
  let next = options.strip === false ? toUint8(bytes) : await stripMetadata(bytes);
  if (options.pageNumbers) {
    next = await stampPageNumbers(next, options);
  }
  return next;
}

export async function createSamplePdf(labels = ['PDF Local sample page 1', 'PDF Local sample page 2', 'PDF Local sample page 3']) {
  const pdf = await PDFDocument.create();
  pdf.setTitle('PDF Local Sample');
  pdf.setAuthor('Sample Author');
  pdf.setSubject('Sample Subject');
  pdf.setKeywords(['sample', 'pdf-local']);
  pdf.setCreator('PDF Local Sample');
  pdf.setProducer('PDF Local Sample');
  pdf.setCreationDate(new Date('2024-01-02T03:04:05Z'));
  pdf.setModificationDate(new Date('2024-06-07T08:09:10Z'));
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  labels.forEach((label, index) => {
    const page = pdf.addPage([595.28, 841.89]);
    page.drawText(label, { x: 56, y: 760, size: 18, font, color: rgb(0.1, 0.12, 0.16) });
    page.drawText(`Page ${index + 1} of ${labels.length}`, { x: 56, y: 730, size: 12, font, color: rgb(0.3, 0.34, 0.4) });
  });
  return pdf.save();
}
