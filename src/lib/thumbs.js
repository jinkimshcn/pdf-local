import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const ASSET_BASE = `${import.meta.env.BASE_URL}pdfjs`;

export async function openPdfDocument(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const loadingTask = pdfjsLib.getDocument({
    data: data.slice(),
    cMapUrl: `${ASSET_BASE}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${ASSET_BASE}/standard_fonts/`,
    iccUrl: `${ASSET_BASE}/iccs/`,
    wasmUrl: `${ASSET_BASE}/wasm/`,
    useSystemFonts: true,
    isEvalSupported: false,
    disableAutoFetch: true,
    disableStream: true,
    verbosity: 0
  });
  return loadingTask.promise;
}

export async function renderPageThumb(pdf, pageNumber, maxWidth = 140) {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1 });
  const scale = Math.min(1.4, maxWidth / viewport.width);
  const scaled = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(scaled.width));
  canvas.height = Math.max(1, Math.floor(scaled.height));
  const context = canvas.getContext('2d', { alpha: false });
  const renderTask = page.render({ canvas, canvasContext: context, viewport: scaled });
  await renderTask.promise;
  return canvas;
}

export async function renderThumbnails(bytes, maxWidth = 140) {
  const pdf = await openPdfDocument(bytes);
  const thumbs = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    thumbs.push(await renderPageThumb(pdf, pageNumber, maxWidth));
  }
  if (typeof pdf.cleanup === 'function') {
    try {
      await pdf.cleanup();
    } catch {
      /* canvases are already painted */
    }
  }
  return thumbs;
}

export async function rasterizeToPng(bytes, mime) {
  const blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const pngBlob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('PNG encode failed'))), 'image/png');
  });
  return new Uint8Array(await pngBlob.arrayBuffer());
}
