# PDF Local

Bilingual Korean/English PDF utility that runs entirely in the browser. Merge, split, rotate, convert images, strip metadata, and stamp page numbers without uploading files.

100% Local — Your PDFs Never Leave Your Device

## Tools

1. **Merge PDFs** — drop multiple PDFs, reorder them, check page counts, and download one file
2. **Split & Extract Pages** — preview pages, extract ranges such as `1-3, 5, 8-10`, delete pages, or split every page
3. **Rotate & Reorder Pages** — rotate by 90°, 180°, or 270°, reorder, and export
4. **Images to PDF** — PNG, JPG, and WebP to A4, US Letter, or fit-to-image pages
5. **Strip Metadata & Add Page Numbers** — wipe Title, Author, Subject, Creator, Producer, Keywords, and dates, then optionally stamp `1 / N` or `Page 1`

## Guides

Twelve static SEO pages live under `guides/<slug>/index.html` (6 English + 6 Korean). Deep links such as `?tab=split&lang=en` open the matching tool and language.

Runtime library notices are on `/pdf-local/third-party-licenses/` when hosted on GitHub Pages.

## Privacy

Processing uses `pdf-lib` and `pdfjs-dist` in the browser. There is no backend, no external API, and no upload. The static CSP uses `connect-src 'none'`, and the app sets no cookies or trackers.

## Local development

```bash
npm install
npm test
npm run dev
```

Open `http://127.0.0.1:4173/pdf-local/?lang=en`.

The production site is `https://jinkimshcn.github.io/pdf-local/`.

```bash
npm run build
npm run preview
npm run test:browser
```
