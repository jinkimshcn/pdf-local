import { chromium } from 'playwright';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ORIGIN = process.env.PDF_LOCAL_ORIGIN || 'http://127.0.0.1:4173';
const BASE = process.env.PDF_LOCAL_URL || `${ORIGIN}/pdf-local`;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function writeSamplePdf(path, labels) {
  const pdf = await PDFDocument.create();
  pdf.setTitle('Browser Sample');
  pdf.setAuthor('Browser Author');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  labels.forEach((label) => {
    const page = pdf.addPage([300, 400]);
    page.drawText(label, { x: 24, y: 360, size: 14, font, color: rgb(0, 0, 0) });
  });
  writeFileSync(path, await pdf.save());
}

async function main() {
  const dir = mkdtempSync(join(tmpdir(), 'pdf-local-'));
  const pdfA = join(dir, 'a.pdf');
  const pdfB = join(dir, 'b.pdf');
  await writeSamplePdf(pdfA, ['A1', 'A2']);
  await writeSamplePdf(pdfB, ['B1']);

  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const externalRequests = [];
  const consoleErrors = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
      externalRequests.push(url);
    }
  });
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => {
    consoleErrors.push(error.message);
  });

  await page.goto(`${BASE}/?lang=en&tab=merge`, { waitUntil: 'networkidle' });
  const badge = await page.locator('#privacy-badge').innerText();
  assert(badge.includes('100% Local'), `English privacy badge missing: ${badge}`);
  assert((await page.locator('#privacy-hero').innerText()).includes('Your PDFs Never Leave Your Device'), 'Hero privacy line missing');
  assert((await page.locator('h1').innerText()) === 'PDF Local', 'App title missing');
  assert(await page.locator('#guide-en').isVisible(), 'English guides should be visible');
  assert(!(await page.locator('#guide-ko').isVisible()), 'Korean guides should be hidden in English');
  assert(await page.locator('meta[http-equiv="Content-Security-Policy"]').count(), 'CSP meta missing');
  assert((await page.locator('#tool').getAttribute('tabindex')) === '-1', 'Skip target needs tabindex=-1');
  assert(await page.locator('nav[aria-label]').count(), 'Nav landmark missing');
  assert(await page.locator('#live-polite[aria-live="polite"]').count(), 'Polite live region missing');
  assert(await page.locator('#live-alert[role="alert"]').count(), 'Alert live region missing');
  assert((await page.locator('#footer-gumroad').getAttribute('href')).includes('utm_medium=footer_cta'), 'Footer Gumroad UTM missing');
  assert(await page.locator('a[href*="kbeauty-local"]').count(), 'K-Beauty sister link missing');
  const cookies = await page.context().cookies();
  assert(cookies.length === 0, `Cookies present: ${cookies.map((cookie) => cookie.name).join(',')}`);
  const cls = await page.evaluate(() => {
    const entries = performance.getEntriesByType('layout-shift');
    return entries.reduce((sum, entry) => sum + (entry.hadRecentInput ? 0 : entry.value), 0);
  });
  assert(cls < 0.05, `Desktop CLS too high: ${cls}`);

  await page.click('#merge-sample');
  await page.waitForSelector('#merge-list .file-row');
  assert((await page.locator('#merge-list .file-row').count()) === 2, 'Sample merge should load two PDFs');
  const downloadPromise = page.waitForEvent('download');
  await page.click('#merge-run');
  const download = await downloadPromise;
  assert(download.suggestedFilename() === 'pdf-local-merged.pdf', 'Merged download name mismatch');
  await page.waitForSelector('#merge-next:not(.hidden)');
  assert((await page.locator('#merge-next a[href*="sheetfix-local"]').count()) === 1, 'Merge result sister CTA missing');
  assert((await page.locator('#merge-next a[href*="utm_medium=result_cta"]').count()) === 1, 'Merge result store CTA missing');

  await page.goto(`${BASE}/?lang=en&tab=split`, { waitUntil: 'networkidle' });
  assert(await page.locator('#panel-split').evaluate((node) => node.classList.contains('active')), 'Deep link tab=split failed');
  await page.setInputFiles('#split-input', pdfA);
  await page.waitForSelector('#split-pages canvas');
  assert((await page.locator('#split-pages canvas').count()) === 2, 'Split page thumbnails missing');
  const thumbPixels = await page.locator('#split-pages canvas').first().evaluate((canvas) => {
    const data = canvas.getContext('2d').getImageData(2, 2, 1, 1).data;
    return [...data];
  });
  assert(thumbPixels[3] > 0 && thumbPixels[0] > 200, `Split thumbnail did not paint a page: ${thumbPixels.join(',')}`);
  await page.fill('#split-range', '1');
  const extractDownload = page.waitForEvent('download');
  await page.click('#split-extract');
  assert((await extractDownload).suggestedFilename() === 'pdf-local-extract.pdf', 'Extract download missing');

  await page.goto(`${BASE}/?lang=ko&tab=organize`, { waitUntil: 'networkidle' });
  assert((await page.locator('#privacy-badge').innerText()).includes('100% 로컬'), 'Korean privacy badge missing');
  await page.click('#organize-sample');
  await page.waitForSelector('#organize-pages .page-card');
  await page.locator('#organize-pages .page-card').first().getByRole('button', { name: '오른쪽 90°' }).click();
  const organizeDownload = page.waitForEvent('download');
  await page.click('#organize-run');
  assert((await organizeDownload).suggestedFilename() === 'pdf-local-organized.pdf', 'Organize download missing');

  await page.goto(`${BASE}/?lang=en&tab=img2pdf`, { waitUntil: 'networkidle' });
  await page.click('#img-sample');
  await page.waitForSelector('#img-list .file-row');
  const imgDownload = page.waitForEvent('download');
  await page.click('#img-run');
  assert((await imgDownload).suggestedFilename() === 'pdf-local-images.pdf', 'Images-to-PDF download missing');
  await page.waitForSelector('#img-next:not(.hidden)');
  assert((await page.locator('#img-next a[href*="imgclean-local"]').count()) === 1, 'Images result sister CTA missing');

  await page.goto(`${BASE}/?lang=en&tab=clean`, { waitUntil: 'networkidle' });
  await page.setInputFiles('#clean-input', pdfB);
  await page.waitForSelector('#clean-meta tr');
  const metaText = await page.locator('#clean-meta').innerText();
  assert(metaText.includes('Browser Author'), `Metadata inspect missing author: ${metaText}`);
  await page.check('#clean-numbers');
  const cleanDownload = page.waitForEvent('download');
  await page.click('#clean-run');
  assert((await cleanDownload).suggestedFilename() === 'pdf-local-clean.pdf', 'Clean download missing');
  await page.waitForFunction(() => document.querySelector('#clean-meta')?.innerText.includes('—'));

  await page.click('#lang-toggle');
  assert((await page.locator('#privacy-badge').innerText()).includes('100% 로컬'), 'Language switcher should persist Korean');
  assert(page.url().includes('lang=ko'), 'Language switcher should write lang=ko');

  await page.locator('#seo-guides-ko summary').click();
  assert((await page.locator('#seo-guides-ko a[href^="./guides/"]').count()) === 6, 'Korean SEO guides index should list 6 pages');

  const guide = await page.goto(`${BASE}/guides/merge-pdf-without-uploading/`, { waitUntil: 'networkidle' });
  assert(guide.ok(), 'English merge guide should load');
  assert((await page.locator('h1').innerText()).includes('Merge PDF'), 'Merge guide heading missing');
  assert(await page.locator('footer a[href="../../third-party-licenses/?lang=en"]').count(), 'Guide footer should link to third-party licenses');

  const licensesSlash = await page.goto(`${BASE}/third-party-licenses/?lang=en`, { waitUntil: 'networkidle' });
  assert(licensesSlash.ok(), 'Third-party licenses page with trailing slash should load');
  assert((await page.locator('h1').innerText()).includes('Third-Party Open-Source Licenses'), 'English licenses heading missing');
  assert((await page.locator('[data-library="pdf-lib"]').count()) === 1, 'pdf-lib license card missing');
  assert((await page.locator('[data-library="pdfjs-dist"]').count()) === 1, 'pdfjs-dist license card missing');
  assert((await page.locator('.license-block pre').first().innerText()).includes('Permission is hereby granted'), 'Full MIT license text missing');

  const licensesBare = await page.goto(`${BASE}/third-party-licenses?lang=ko`, { waitUntil: 'networkidle' });
  assert(licensesBare.ok(), 'Third-party licenses path without trailing slash should load');
  assert((await page.locator('h1').innerText()).includes('서드파티 오픈소스 라이선스'), 'Korean licenses heading missing');
  await page.click('#licenses-lang');
  assert((await page.locator('h1').innerText()).includes('Third-Party Open-Source Licenses'), 'Licenses language switch failed');

  await page.goto(`${BASE}/guides/merge-pdf-without-uploading/`, { waitUntil: 'networkidle' });
  await page.click('a.jump-btn');
  await page.waitForURL(/tab=merge/);
  assert(page.url().includes('tab=merge') && page.url().includes('lang=en'), `Guide CTA should deep-link: ${page.url()}`);

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const mobileErrors = [];
  mobile.on('pageerror', (error) => mobileErrors.push(error.message));
  mobile.on('console', (message) => {
    if (message.type() === 'error') mobileErrors.push(message.text());
  });
  await mobile.goto(`${BASE}/?lang=en&tab=merge`, { waitUntil: 'networkidle' });
  assert(await mobile.locator('#privacy-hero').isVisible(), 'Mobile privacy hero missing');
  assert(await mobile.locator('#tab-clean').isVisible(), 'Mobile tabs missing');
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(overflow <= 0, `Mobile horizontal overflow: ${overflow}px`);
  for (const selector of ['#tab-merge', '#tab-clean', '#merge-run', '#lang-toggle', '#merge-sample']) {
    const box = await mobile.locator(selector).boundingBox();
    assert(box && box.height >= 44 && box.width >= 44, `${selector} touch target too small: ${JSON.stringify(box)}`);
  }

  await browser.close();

  if (consoleErrors.length) throw new Error(`Console errors: ${consoleErrors.join(' | ')}`);
  if (mobileErrors.length) throw new Error(`Mobile console errors: ${mobileErrors.join(' | ')}`);
  if (externalRequests.length) throw new Error(`External requests: ${externalRequests.join(' | ')}`);
  console.log('browser check passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
