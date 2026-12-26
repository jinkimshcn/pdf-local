import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import {
  cleanPdf,
  createSamplePdf,
  deletePages,
  detectImageKind,
  extractPages,
  imagesToPdf,
  inspectPdf,
  mergePdfs,
  organizePdf,
  splitEveryPage,
  stampPageNumbers,
  stripMetadata
} from '../src/lib/pdf-ops.js';
import { JPG_1X1, PNG_1X1, loadDoc, makePdf, pageCount } from './helpers.js';

describe('PDF operations with generated files', () => {
  it('merges two PDFs and keeps page order', async () => {
    const a = await makePdf(['A1', 'A2']);
    const b = await makePdf(['B1']);
    const merged = await mergePdfs([a, b]);
    assert.equal(await pageCount(merged), 3);
    const info = await inspectPdf(merged);
    assert.equal(info.pageCount, 3);
  });

  it('extracts, deletes, and splits pages', async () => {
    const src = await makePdf(['P1', 'P2', 'P3', 'P4', 'P5']);
    const extracted = await extractPages(src, [1, 3, 5]);
    assert.equal(await pageCount(extracted), 3);

    const deleted = await deletePages(src, [2, 4]);
    assert.equal(await pageCount(deleted), 3);

    const parts = await splitEveryPage(src);
    assert.equal(parts.length, 5);
    for (const part of parts) {
      assert.equal(await pageCount(part.bytes), 1);
    }
  });

  it('rotates and reorders pages', async () => {
    const src = await makePdf(['P1', 'P2', 'P3']);
    const organized = await organizePdf(src, [
      { index: 2, rotation: 90 },
      { index: 0, rotation: 180 },
      { index: 1, rotation: 270 }
    ]);
    const doc = await loadDoc(organized);
    assert.equal(doc.getPageCount(), 3);
    assert.deepEqual(
      doc.getPages().map((page) => page.getRotation().angle),
      [90, 180, 270]
    );
  });

  it('builds a PDF from PNG and JPEG images', async () => {
    assert.equal(detectImageKind(PNG_1X1, 'image/png'), 'png');
    assert.equal(detectImageKind(JPG_1X1, 'image/jpeg'), 'jpg');
    const pdf = await imagesToPdf(
      [
        { bytes: PNG_1X1, kind: 'png' },
        { bytes: JPG_1X1, kind: 'jpg' }
      ],
      { pageSize: 'a4', marginMm: 12 }
    );
    assert.equal(await pageCount(pdf), 2);
    const letter = await imagesToPdf([{ bytes: PNG_1X1, kind: 'png' }], { pageSize: 'letter', marginMm: 8 });
    const letterDoc = await loadDoc(letter);
    assert.equal(Math.round(letterDoc.getPage(0).getWidth()), 612);
    const fit = await imagesToPdf([{ bytes: PNG_1X1, kind: 'png' }], { pageSize: 'fit', marginMm: 0 });
    const fitDoc = await loadDoc(fit);
    assert.equal(fitDoc.getPage(0).getWidth(), 1);
  });

  it('inspects and strips metadata completely', async () => {
    const src = await makePdf(['Meta'], {
      Title: 'Secret Title',
      Author: 'Jane Doe',
      Subject: 'Private Subject',
      Creator: 'Writer App',
      Producer: 'Office Producer',
      Keywords: ['alpha', 'beta'],
      CreationDate: new Date('2020-01-02T03:04:05Z'),
      ModificationDate: new Date('2021-06-07T08:09:10Z')
    });
    const before = await inspectPdf(src);
    assert.equal(before.metadata.Title, 'Secret Title');
    assert.equal(before.metadata.Author, 'Jane Doe');
    assert.equal(before.metadata.Creator, 'Writer App');
    assert.match(before.metadata.Keywords, /alpha/);

    const stripped = await stripMetadata(src);
    const after = await inspectPdf(stripped);
    for (const key of ['Title', 'Author', 'Subject', 'Creator', 'Producer', 'Keywords', 'CreationDate', 'ModificationDate']) {
      assert.equal(after.metadata[key], '', `${key} should be empty`);
    }
    const raw = Buffer.from(stripped).toString('latin1');
    assert.equal(raw.includes('Secret Title'), false);
    assert.equal(raw.includes('Jane Doe'), false);
    assert.equal(raw.includes('Office Producer'), false);
  });

  it('stamps page numbers in both formats', async () => {
    const src = await makePdf(['N1', 'N2', 'N3']);
    const slash = await stampPageNumbers(src, { format: 'slash', position: 'bottom-center', fontSize: 12 });
    const labeled = await stampPageNumbers(src, { format: 'page', position: 'bottom-right', fontSize: 10 });
    assert.equal(await pageCount(slash), 3);
    assert.equal(await pageCount(labeled), 3);
    assert.equal(slash.byteLength > src.byteLength, true);
    assert.equal(labeled.byteLength > src.byteLength, true);
    const slashDoc = await PDFDocument.load(slash);
    assert.equal(slashDoc.getPageCount(), 3);
  });

  it('cleans metadata and adds numbers together', async () => {
    const src = await createSamplePdf();
    const cleaned = await cleanPdf(src, {
      strip: true,
      pageNumbers: true,
      format: 'slash',
      position: 'bottom-center',
      fontSize: 11
    });
    const info = await inspectPdf(cleaned);
    assert.equal(info.pageCount, 3);
    assert.equal(info.metadata.Title, '');
    assert.equal(info.metadata.Author, '');
  });
});
