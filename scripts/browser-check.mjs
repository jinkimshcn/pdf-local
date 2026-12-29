import { chromium } from 'playwright';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GUIDES } from '../src/guides-data.js';
import {
  STARTER_FOOTER_EN,
  STARTER_FOOTER_KR,
  STARTER_RESULT_EN,
  STARTER_RESULT_KR
} from '../src/starter-links.js';

const ORIGIN = process.env.PDF_LOCAL_ORIGIN || 'http://127.0.0.1:4173';
const BASE = process.env.PDF_LOCAL_URL || `${ORIGIN}/pdf-local`;
const SITE = 'https://jinkimshcn.github.io/pdf-local';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function measureCls(page) {
  return page.evaluate(() => new Promise((resolve) => {
    let value = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) value += entry.value;
      }
    });
    observer.observe({ type: 'layout-shift', buffered: true });
    setTimeout(() => {
      observer.disconnect();
      resolve(value);
    }, 800);
  }));
}

function attachGuards(page, bucket) {
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
      bucket.externalRequests.push(url);
    }
  });
  page.on('console', (message) => {
    if (message.type() === 'error') bucket.consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => {
    bucket.consoleErrors.push(error.message);
  });
}

async function collectHomeHrefs(page) {
  return page.$$eval('a[href]', (nodes) => nodes.map((node) => node.getAttribute('href')));
}

function localUrlForSitemapLoc(loc) {
  assert(loc.startsWith(`${SITE}`), `Unexpected sitemap loc: ${loc}`);
  return `${ORIGIN}/pdf-local${loc.slice(SITE.length)}`;
}

const HANGUL = /[\uAC00-\uD7A3\u3131-\u318E]/;

async function visibleText(page) {
  return page.evaluate(() => document.body.innerText || '');
}

async function assertNoHangul(page, label) {
  const text = await visibleText(page);
  const match = text.match(HANGUL);
  assert(!match, `${label} still has Hangul in visible text: ${match && match[0]}`);
}

function contrastRatio(foreground, background) {
  const parse = (value) => {
    const match = String(value).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return null;
    return [Number(match[1]), Number(match[2]), Number(match[3])].map((channel) => {
      const scaled = channel / 255;
      return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
    });
  };
  const fg = parse(foreground);
  const bg = parse(background);
  if (!fg || !bg) return 0;
  const l1 = 0.2126 * fg[0] + 0.7152 * fg[1] + 0.0722 * fg[2];
  const l2 = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2];
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

async function assertButtonContrast(page, selector, label) {
  const colors = await page.locator(selector).evaluate((node) => {
    const style = getComputedStyle(node);
    return { color: style.color, background: style.backgroundColor };
  });
  const ratio = contrastRatio(colors.color, colors.background);
  assert(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)} is below 4.5: ${JSON.stringify(colors)}`);
}

async function assertOneFilledPrimary(page, label) {
  const primaries = await page.locator('.panel.active .btn-primary, .panel.active .file-btn-primary').evaluateAll((nodes) =>
    nodes
      .filter((node) => {
        const style = getComputedStyle(node);
        return !node.disabled && style.display !== 'none' && style.visibility !== 'hidden' && node.offsetParent !== null;
      })
      .map((node) => node.id || node.className)
  );
  assert(primaries.length === 1, `${label} expected one filled primary, found ${primaries.join(', ') || 'none'}`);
}

async function assertResultAndDownloadVisible(page, prefix, viewport) {
  const card = page.locator(`#${prefix}-result`);
  const download = page.locator(`#${prefix}-download`);
  await card.scrollIntoViewIfNeeded();
  const cardBox = await card.boundingBox();
  const downloadBox = await download.boundingBox();
  assert(cardBox, `${prefix} result card missing`);
  assert(downloadBox, `${prefix} download button missing`);
  assert(cardBox.y >= 0 && cardBox.y < viewport.height, `${prefix} result card not on screen: ${JSON.stringify(cardBox)}`);
  assert(downloadBox.y >= 0 && downloadBox.y + downloadBox.height <= viewport.height + 1, `${prefix} download button not on screen: ${JSON.stringify(downloadBox)}`);
  const headerBox = await page.locator('.topbar').boundingBox();
  assert(headerBox, 'Sticky header missing');
  assert(cardBox.y + 1 >= headerBox.y + headerBox.height, `${prefix} result card is under the sticky header: card=${JSON.stringify(cardBox)} header=${JSON.stringify(headerBox)}`);
}

async function assertNoStoreHome(page, label) {
  const storeHome = await page.locator('a[href^="https://jinkim6.gumroad.com/?"], a[href="https://jinkim6.gumroad.com"], a[href="https://jinkim6.gumroad.com/"]').count();
  assert(storeHome === 0, `${label} still has store-home links`);
}

async function assertSiteIndexLanguage(page, lang) {
  const visibleId = lang === 'en' ? '#site-index-en' : '#site-index-ko';
  const hiddenId = lang === 'en' ? '#site-index-ko' : '#site-index-en';
  assert(await page.locator(visibleId).isVisible(), `${visibleId} should be visible in ${lang}`);
  assert(!(await page.locator(hiddenId).isVisible()), `${hiddenId} should be hidden in ${lang}`);
  const titles = await page.locator(`${visibleId} a[href^="./guides/"]`).allInnerTexts();
  assert(titles.length === 6, `${visibleId} should list 6 guides, found ${titles.length}`);
  const englishTitles = GUIDES.filter((guide) => guide.lang === 'en').map((guide) => guide.title);
  const koreanTitles = GUIDES.filter((guide) => guide.lang === 'ko').map((guide) => guide.title);
  if (lang === 'en') {
    assert(titles.every((title) => !/[가-힣]/.test(title)), `EN site index mixed Korean titles: ${titles.join(' | ')}`);
    assert(titles.every((title) => !koreanTitles.includes(title)), `EN site index mixed Korean titles: ${titles.join(' | ')}`);
    assert((await page.locator(`${visibleId} a[href="./third-party-licenses/"]`).innerText()).includes('Third-party licenses'), 'EN licenses label missing');
  } else {
    assert(titles.every((title) => /[가-힣]/.test(title)), `KR site index mixed English titles: ${titles.join(' | ')}`);
    assert(titles.every((title) => !englishTitles.includes(title)), `KR site index mixed English titles: ${titles.join(' | ')}`);
    assert((await page.locator(`${visibleId} a[href="./third-party-licenses/"]`).innerText()).includes('서드파티 라이선스'), 'KR licenses label missing');
  }
}

async function assertStarterState(page, lang) {
  const resultHref = await page.locator('#result-gumroad').getAttribute('href');
  const footerHref = await page.locator('#footer-gumroad').getAttribute('href');
  const resultCopy = await page.locator('#result-gumroad').innerText();
  const footerCopy = await page.locator('#footer-gumroad').innerText();
  const storeHome = await page.locator('a[href^="https://jinkim6.gumroad.com/?"], a[href="https://jinkim6.gumroad.com"], a[href="https://jinkim6.gumroad.com/"]').count();
  const gumroadCount = await page.locator('a[href*="jinkim6.gumroad.com"]').count();
  assert(storeHome === 0, `${lang} still has store-home links`);
  assert(gumroadCount === 2, `${lang} expected 2 Gumroad links, found ${gumroadCount}`);
  if (lang === 'en') {
    assert(resultHref === STARTER_RESULT_EN, `EN result CTA mismatch: ${resultHref}`);
    assert(footerHref === STARTER_FOOTER_EN, `EN footer CTA mismatch: ${footerHref}`);
    assert(resultCopy.includes('$0+ freelance invoice starter'), `EN result copy mismatch: ${resultCopy}`);
    assert(footerCopy.includes('$0+ freelance starter'), `EN footer copy mismatch: ${footerCopy}`);
  } else {
    assert(resultHref === STARTER_RESULT_KR, `KR result CTA mismatch: ${resultHref}`);
    assert(footerHref === STARTER_FOOTER_KR, `KR footer CTA mismatch: ${footerHref}`);
    assert(resultCopy.includes('$0+ 프리랜서 청구·경비 스타터'), `KR result copy mismatch: ${resultCopy}`);
    assert(footerCopy.includes('$0+ 프리랜서 스타터'), `KR footer copy mismatch: ${footerCopy}`);
  }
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

  const desktopGuards = { externalRequests: [], consoleErrors: [] };
  const krContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const krPage = await krContext.newPage();
  attachGuards(krPage, desktopGuards);
  const krHome = await krPage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  assert(krHome.ok() && krHome.status() === 200, `KR default home HTTP ${krHome && krHome.status()}`);
  assert((await krPage.locator('#privacy-badge').innerText()).includes('100% 로컬'), 'KR default privacy badge missing');
  await assertStarterState(krPage, 'ko');
  await assertSiteIndexLanguage(krPage, 'ko');
  const krCls = await measureCls(krPage);
  assert(krCls < 0.05, `KR desktop CLS too high: ${krCls}`);
  await krPage.click('#lang-toggle');
  await assertStarterState(krPage, 'en');
  await assertSiteIndexLanguage(krPage, 'en');
  await krPage.click('#lang-toggle');
  await assertStarterState(krPage, 'ko');
  await assertSiteIndexLanguage(krPage, 'ko');
  await krContext.close();

  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const externalRequests = desktopGuards.externalRequests;
  const consoleErrors = desktopGuards.consoleErrors;
  attachGuards(page, desktopGuards);

  const enHome = await page.goto(`${BASE}/?lang=en&tab=merge`, { waitUntil: 'networkidle' });
  assert(enHome.ok() && enHome.status() === 200, `EN home HTTP ${enHome && enHome.status()}`);
  const badge = await page.locator('#privacy-badge').innerText();
  assert(badge.includes('100% Local'), `English privacy badge missing: ${badge}`);
  assert((await page.locator('#privacy-hero').count()) === 0, 'Hero privacy badge should be removed');
  assert((await page.locator('.hero-meta').count()) === 0, 'Hero trust line should be removed');
  assert((await page.locator('h1').innerText()).includes('Merge and split PDFs'), 'Benefit headline missing');
  assert(await page.locator('#try-example').isVisible(), 'Try an example button missing');
  assert(await page.locator('#merge-drop .file-btn').evaluate((node) => node.classList.contains('file-btn-primary')), 'Choose files should be primary before a result');
  await assertOneFilledPrimary(page, 'EN first screen');
  await assertButtonContrast(page, '#merge-drop .file-btn', 'Choose files');
  assert((await page.locator('[data-i18n="tryExample"]').count()) === 5, 'Each tool should keep one example button');
  assert((await page.locator('#merge-sample, #split-sample, #organize-sample, #img-sample, #clean-sample').count()) === 0, 'Sample-only buttons should be removed');
  assert(await page.locator('#guide-en').isVisible(), 'English guides should be visible');
  assert(!(await page.locator('#guide-ko').isVisible()), 'Korean guides should be hidden in English');
  assert(await page.locator('#workflow-en').isVisible(), 'English workflow section should be visible');
  assert(await page.locator('#local-why-en').isVisible(), 'English local-why section should be visible');
  assert(await page.locator('meta[http-equiv="Content-Security-Policy"]').count(), 'CSP meta missing');
  assert((await page.locator('#tool').getAttribute('tabindex')) === '-1', 'Skip target needs tabindex=-1');
  assert(await page.locator('nav[aria-label]').count(), 'Nav landmark missing');
  assert(await page.locator('#live-polite[aria-live="polite"]').count(), 'Polite live region missing');
  assert(await page.locator('#live-alert[role="alert"]').count(), 'Alert live region missing');
  await assertStarterState(page, 'en');
  await assertSiteIndexLanguage(page, 'en');
  assert(await page.locator('a[href*="kbeauty-local"]').count(), 'K-Beauty sister link missing');
  assert(await page.locator('a[href*="sheetfix-local"]').count(), 'SheetFix sister link missing');
  assert(await page.locator('a[href*="devclean-local"]').count(), 'DevClean sister link missing');
  assert(await page.locator('a[href*="imgclean-local"]').count(), 'ImgClean sister link missing');
  assert(await page.locator('a[href*="qr-local"]').count(), 'QR sister link missing');
  const cookies = await page.context().cookies();
  assert(cookies.length === 0, `Cookies present: ${cookies.map((cookie) => cookie.name).join(',')}`);
  const cls = await measureCls(page);
  assert(cls < 0.05, `Desktop CLS too high: ${cls}`);
  console.log(`desktop EN CLS ${cls}`);
  console.log(`desktop KR CLS ${krCls}`);

  await page.setInputFiles('#merge-input', [pdfA, pdfB]);
  await page.waitForSelector('#merge-list .file-row');
  assert((await page.locator('#merge-list .file-row').count()) === 2, 'Merge should load two PDFs');
  const downloadPromise = page.waitForEvent('download');
  await page.click('#merge-run');
  const download = await downloadPromise;
  assert(download.suggestedFilename() === 'pdf-local-merged.pdf', 'Merged download name mismatch');
  await page.waitForSelector('#merge-result:not(.hidden)');
  await page.waitForSelector('#merge-next:not(.hidden)');
  await page.waitForSelector('#result-starter:not(.hidden)');
  assert((await page.locator('#merge-result [data-result-name]').innerText()) === 'pdf-local-merged.pdf', 'Merge result filename missing');
  assert((await page.locator('#merge-next a[href*="sheetfix-local"]').count()) === 1, 'Merge result sister CTA missing');
  assert((await page.locator('#result-gumroad').getAttribute('href')) === STARTER_RESULT_EN, 'Merge result starter CTA missing');

  await page.goto(`${BASE}/?lang=en&tab=merge`, { waitUntil: 'networkidle' });
  const exampleDownload = page.waitForEvent('download');
  await page.click('#try-example');
  assert((await exampleDownload).suggestedFilename() === 'pdf-local-merged.pdf', 'Example button should download a merged PDF');
  await page.waitForSelector('#merge-result:not(.hidden)');
  assert((await page.locator('#merge-list .file-row').count()) === 2, 'Example should load two sample PDFs');
  assert((await page.locator('#merge-ok').innerText()).includes('Done'), 'Example should finish with a result status');
  assert(((await page.locator('#merge-run').getAttribute('class')) || '').includes('btn-primary') === false, 'Merge action should become secondary after a result');
  assert(((await page.locator('#merge-download').getAttribute('class')) || '').includes('btn-primary'), 'Download again should stay primary after a result');
  assert(((await page.locator('#merge-drop .file-btn').getAttribute('class')) || '').includes('file-btn-primary') === false, 'Choose files should become secondary after a result');
  await assertOneFilledPrimary(page, 'EN merge result');
  await assertButtonContrast(page, '#merge-download', 'Download again');
  await assertButtonContrast(page, '#merge-drop .file-btn', 'Choose files after result');
  await assertNoHangul(page, 'EN merge example');
  await assertResultAndDownloadVisible(page, 'merge', { width: 1280, height: 800 });

  const exampleTabs = [
    { tab: 'split', prefix: 'split', file: 'pdf-local-extract.pdf' },
    { tab: 'organize', prefix: 'organize', file: 'pdf-local-organized.pdf' },
    { tab: 'img2pdf', prefix: 'img', file: 'pdf-local-images.pdf' },
    { tab: 'clean', prefix: 'clean', file: 'pdf-local-clean.pdf' }
  ];
  for (const item of exampleTabs) {
    await page.goto(`${BASE}/?lang=en&tab=${item.tab}`, { waitUntil: 'networkidle' });
    await assertNoHangul(page, `EN ${item.tab} first screen`);
    const downloadWait = page.waitForEvent('download');
    await page.click(`#${item.tab === 'img2pdf' ? 'img' : item.tab}-try`);
    assert((await downloadWait).suggestedFilename() === item.file, `${item.tab} example download mismatch`);
    await page.waitForSelector(`#${item.prefix}-result:not(.hidden)`);
    await assertNoHangul(page, `EN ${item.tab} example`);
    await assertResultAndDownloadVisible(page, item.prefix, { width: 1280, height: 800 });
  }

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
  await page.setInputFiles('#organize-input', pdfA);
  await page.waitForSelector('#organize-pages .page-card');
  await page.locator('#organize-pages .page-card').first().getByRole('button', { name: '오른쪽 90°' }).click();
  const organizeDownload = page.waitForEvent('download');
  await page.click('#organize-run');
  assert((await organizeDownload).suggestedFilename() === 'pdf-local-organized.pdf', 'Organize download missing');

  await page.goto(`${BASE}/?lang=en&tab=img2pdf`, { waitUntil: 'networkidle' });
  const imgDownload = page.waitForEvent('download');
  await page.click('#img-try');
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
  await assertStarterState(page, 'ko');
  await assertSiteIndexLanguage(page, 'ko');

  const sitemapXml = await (await page.request.get(`${BASE}/sitemap.xml`)).text();
  const sitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert(sitemapLocs.length === 14, `Sitemap should list 14 URLs, found ${sitemapLocs.length}`);
  assert(sitemapXml.includes('<lastmod>2026-12-27</lastmod>'), 'Sitemap lastmod should be 2026-12-27');
  const robotsTxt = await (await page.request.get(`${BASE}/robots.txt`)).text();
  assert(robotsTxt.includes('Allow: /'), 'robots.txt should allow /');
  assert(robotsTxt.includes('Sitemap: https://jinkimshcn.github.io/pdf-local/sitemap.xml'), 'robots.txt sitemap pointer missing');
  await page.goto(`${BASE}/?lang=ko`, { waitUntil: 'networkidle' });
  const homeHrefs = await collectHomeHrefs(page);
  for (const loc of sitemapLocs) {
    const path = loc.slice(SITE.length) || '/';
    const relative = path === '/' ? './' : `.${path}`;
    const absolute = `${SITE}${path === '/' ? '/' : path}`;
    const linked = homeHrefs.some((href) => href === relative || href === path || href === absolute || href === `${BASE}${path === '/' ? '/' : path}`);
    assert(linked, `Home page missing crawlable link for ${loc}`);
    const local = localUrlForSitemapLoc(loc);
    const response = await page.request.get(local);
    assert(response.ok(), `Sitemap URL did not resolve locally: ${local} (${response.status()})`);
  }

  for (const item of GUIDES) {
    const guidePage = await page.goto(`${BASE}/guides/${item.slug}/`, { waitUntil: 'networkidle' });
    assert(guidePage.ok(), `${item.slug} should load`);
    await assertNoStoreHome(page, item.slug);
    const expected = item.lang === 'en' ? STARTER_FOOTER_EN : STARTER_FOOTER_KR;
    const href = await page.locator('footer a[href*="jinkim6.gumroad.com"]').getAttribute('href');
    assert(href === expected, `${item.slug} starter href mismatch: ${href}`);
  }

  const guide = await page.goto(`${BASE}/guides/merge-pdf-without-uploading/`, { waitUntil: 'networkidle' });
  assert(guide.ok(), 'English merge guide should load');
  assert((await page.locator('h1').innerText()).includes('Merge PDF'), 'Merge guide heading missing');
  assert(await page.locator('footer a[href="../../third-party-licenses/?lang=en"]').count(), 'Guide footer should link to third-party licenses');

  const licensesSlash = await page.goto(`${BASE}/third-party-licenses/?lang=en`, { waitUntil: 'networkidle' });
  assert(licensesSlash.ok(), 'Third-party licenses page with trailing slash should load');
  assert((await page.locator('h1').innerText()).includes('Third-Party Open-Source Licenses'), 'English licenses heading missing');
  await assertNoStoreHome(page, 'licenses-en');
  assert((await page.locator('#licenses-gumroad').getAttribute('href')) === STARTER_FOOTER_EN, 'Licenses EN runtime href mismatch');
  assert((await page.locator('[data-library="pdf-lib"]').count()) === 1, 'pdf-lib license card missing');
  assert((await page.locator('[data-library="pdfjs-dist"]').count()) === 1, 'pdfjs-dist license card missing');
  assert((await page.locator('.license-block pre').first().innerText()).includes('Permission is hereby granted'), 'Full MIT license text missing');

  const licensesBare = await page.goto(`${BASE}/third-party-licenses?lang=ko`, { waitUntil: 'networkidle' });
  assert(licensesBare.ok(), 'Third-party licenses path without trailing slash should load');
  assert((await page.locator('h1').innerText()).includes('서드파티 오픈소스 라이선스'), 'Korean licenses heading missing');
  await assertNoStoreHome(page, 'licenses-ko');
  assert((await page.locator('#licenses-gumroad').getAttribute('href')) === STARTER_FOOTER_KR, 'Licenses KR runtime href mismatch');
  await page.click('#licenses-lang');
  assert((await page.locator('h1').innerText()).includes('Third-Party Open-Source Licenses'), 'Licenses language switch failed');
  await assertNoStoreHome(page, 'licenses-toggle-en');
  assert((await page.locator('#licenses-gumroad').getAttribute('href')) === STARTER_FOOTER_EN, 'Licenses toggle should keep EN starter href');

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
  mobile.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
      externalRequests.push(url);
    }
  });
  const mobileKr = await mobile.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  assert(mobileKr.ok() && mobileKr.status() === 200, `Mobile KR home HTTP ${mobileKr && mobileKr.status()}`);
  await assertStarterState(mobile, 'ko');
  await assertSiteIndexLanguage(mobile, 'ko');
  const mobileKrCls = await measureCls(mobile);
  assert(mobileKrCls < 0.05, `Mobile KR CLS too high: ${mobileKrCls}`);
  const mobileEn = await mobile.goto(`${BASE}/?lang=en&tab=merge`, { waitUntil: 'networkidle' });
  assert(mobileEn.ok() && mobileEn.status() === 200, `Mobile EN home HTTP ${mobileEn && mobileEn.status()}`);
  await assertStarterState(mobile, 'en');
  await assertSiteIndexLanguage(mobile, 'en');
  const mobileCls = await measureCls(mobile);
  assert(mobileCls <= 0.02, `Mobile EN CLS too high: ${mobileCls}`);
  await mobile.click('#lang-toggle');
  await assertStarterState(mobile, 'ko');
  await assertSiteIndexLanguage(mobile, 'ko');
  await mobile.click('#lang-toggle');
  await assertStarterState(mobile, 'en');
  await assertSiteIndexLanguage(mobile, 'en');
  assert(await mobile.locator('#privacy-badge').isVisible(), 'Mobile privacy badge missing');
  assert((await mobile.locator('#privacy-hero').count()) === 0, 'Mobile hero privacy badge should be removed');
  assert(await mobile.locator('#tab-clean').isVisible(), 'Mobile tabs missing');
  const headerBox = await mobile.locator('.topbar').boundingBox();
  assert(headerBox && headerBox.height <= 96, `Mobile header should stay within two lines: ${JSON.stringify(headerBox)}`);
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(overflow <= 0, `Mobile horizontal overflow: ${overflow}px`);
  const tabScroll = await mobile.locator('.tabs').evaluate((node) => node.scrollWidth - node.clientWidth);
  assert(tabScroll > 8, `Mobile tabs should overflow horizontally: ${tabScroll}`);
  const tabMask = await mobile.locator('.tabs').evaluate((node) => getComputedStyle(node).maskImage || getComputedStyle(node).webkitMaskImage);
  assert(String(tabMask).includes('linear-gradient'), `Mobile tabs should fade at the right edge: ${tabMask}`);
  assert((await mobile.locator('#tool > nav').evaluate((node) => getComputedStyle(node, '::after').opacity)) !== '0', 'Mobile tabs should show a scroll arrow');
  for (const selector of ['#tab-merge', '#tab-clean', '#merge-run', '#lang-toggle', '#try-example']) {
    const box = await mobile.locator(selector).boundingBox();
    assert(box && box.height >= 44 && box.width >= 44, `${selector} touch target too small: ${JSON.stringify(box)}`);
  }
  const tryBox = await mobile.locator('#try-example').boundingBox();
  const dropBox = await mobile.locator('#merge-drop').boundingBox();
  const emptyBox = await mobile.locator('#merge-empty').boundingBox();
  assert(tryBox && tryBox.y + tryBox.height <= 844, `Try example should sit on the first mobile screen: ${JSON.stringify(tryBox)}`);
  assert(dropBox && dropBox.y < 844, `Drop zone should start on the first mobile screen: ${JSON.stringify(dropBox)}`);
  assert(emptyBox && emptyBox.y < 844, `File list empty state should start on the first mobile screen: ${JSON.stringify(emptyBox)}`);
  await assertNoHangul(mobile, 'Mobile EN first screen');
  const mobileExample = mobile.waitForEvent('download');
  await mobile.click('#try-example');
  assert((await mobileExample).suggestedFilename() === 'pdf-local-merged.pdf', 'Mobile example should download a merged PDF');
  await mobile.waitForSelector('#merge-result:not(.hidden)');
  assert(((await mobile.locator('#merge-run').getAttribute('class')) || '').includes('btn-primary') === false, 'Mobile merge action should become secondary after a result');
  assert(((await mobile.locator('#merge-download').getAttribute('class')) || '').includes('btn-primary'), 'Mobile download again should stay primary after a result');
  assert(((await mobile.locator('#merge-drop .file-btn').getAttribute('class')) || '').includes('file-btn-primary') === false, 'Mobile Choose files should become secondary after a result');
  await assertOneFilledPrimary(mobile, 'Mobile EN merge result');
  await assertButtonContrast(mobile, '#merge-download', 'Mobile download again');
  await assertNoHangul(mobile, 'Mobile EN merge example');
  await assertResultAndDownloadVisible(mobile, 'merge', { width: 390, height: 844 });
  const mobileExampleCls = await measureCls(mobile);
  assert(mobileExampleCls <= 0.02, `Mobile EN CLS after example too high: ${mobileExampleCls}`);
  console.log(`mobile KR CLS ${mobileKrCls}`);
  console.log(`mobile EN CLS ${mobileCls}`);
  console.log(`mobile EN CLS after example ${mobileExampleCls}`);

  await browser.close();

  if (consoleErrors.length) throw new Error(`Console errors: ${consoleErrors.join(' | ')}`);
  if (mobileErrors.length) throw new Error(`Mobile console errors: ${mobileErrors.join(' | ')}`);
  if (externalRequests.length) throw new Error(`External requests: ${externalRequests.join(' | ')}`);
  console.log('browser check passed');
  console.log(JSON.stringify({
    desktopKrCls: krCls,
    desktopEnCls: cls,
    mobileKrCls,
    mobileEnCls: mobileCls,
    mobileEnExampleCls: mobileExampleCls
  }));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
