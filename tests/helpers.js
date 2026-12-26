import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

export const JPG_1X1 = Buffer.from(
  '/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgEBAQEBAUFBQUFBQYGBgYGBgYGBgYGBgYHBwcICAgHBwcGBgcHCAgICAkJCQgICAgJCQoKCgwMCwsODg4RERT/xABMAAEBAAAAAAAAAAAAAAAAAAAABgEBAQAAAAAAAAAAAAAAAAAABgcQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAIAAgDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCLAFF/f//Z',
  'base64'
);

export async function makePdf(labels, metadata = {}) {
  const pdf = await PDFDocument.create();
  if (metadata.Title) pdf.setTitle(metadata.Title);
  if (metadata.Author) pdf.setAuthor(metadata.Author);
  if (metadata.Subject) pdf.setSubject(metadata.Subject);
  if (metadata.Creator) pdf.setCreator(metadata.Creator);
  if (metadata.Producer) pdf.setProducer(metadata.Producer);
  if (metadata.Keywords) pdf.setKeywords(metadata.Keywords);
  if (metadata.CreationDate) pdf.setCreationDate(metadata.CreationDate);
  if (metadata.ModificationDate) pdf.setModificationDate(metadata.ModificationDate);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  labels.forEach((label) => {
    const page = pdf.addPage([300, 400]);
    page.drawText(label, { x: 24, y: 360, size: 14, font, color: rgb(0, 0, 0) });
  });
  return pdf.save();
}

export async function pageCount(bytes) {
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  return pdf.getPageCount();
}

export async function pageTexts(bytes) {
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  return pdf.getPages().map((page) => page.getRotation().angle);
}

export async function loadDoc(bytes) {
  return PDFDocument.load(bytes, { updateMetadata: false });
}
