import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES, SITE } from '../src/guides-data.js';
import {
  STARTER_FOOTER_EN,
  STARTER_FOOTER_KR,
  STARTER_RESULT_EN,
  STARTER_RESULT_KR,
  freelanceStarterUrl
} from '../src/starter-links.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');

function sitemapLocs(source) {
  return [...source.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

function localPathFor(canonical) {
  const prefix = `${SITE}`;
  assert.equal(canonical.startsWith(prefix), true, `Unexpected sitemap host: ${canonical}`);
  const path = canonical.slice(prefix.length) || '/';
  if (path === '/') return new URL('../index.html', import.meta.url);
  if (path === '/third-party-licenses/') return new URL('../third-party-licenses/index.html', import.meta.url);
  const guide = path.match(/^\/guides\/([^/]+)\/$/);
  if (guide) return new URL(`../guides/${guide[1]}/index.html`, import.meta.url);
  return null;
}

describe('Track 2 CRO starter CTAs and crawlable home links', () => {
  it('builds exact KR and EN $0+ starter URLs', () => {
    assert.equal(
      freelanceStarterUrl('ko', 'result_cta'),
      'https://jinkim6.gumroad.com/l/2027-kr-free-freelance-invoice-expense-starter?utm_source=pdf-local&utm_medium=result_cta&utm_campaign=freelance_starter_free&utm_content=kr'
    );
    assert.equal(
      freelanceStarterUrl('ko', 'footer_cta'),
      'https://jinkim6.gumroad.com/l/2027-kr-free-freelance-invoice-expense-starter?utm_source=pdf-local&utm_medium=footer_cta&utm_campaign=freelance_starter_free&utm_content=kr'
    );
    assert.equal(
      freelanceStarterUrl('en', 'result_cta'),
      'https://jinkim6.gumroad.com/l/2027-free-freelance-invoice-expense-starter?utm_source=pdf-local&utm_medium=result_cta&utm_campaign=freelance_starter_free&utm_content=en'
    );
    assert.equal(
      freelanceStarterUrl('en', 'footer_cta'),
      'https://jinkim6.gumroad.com/l/2027-free-freelance-invoice-expense-starter?utm_source=pdf-local&utm_medium=footer_cta&utm_campaign=freelance_starter_free&utm_content=en'
    );
    assert.equal(STARTER_RESULT_KR, freelanceStarterUrl('ko', 'result_cta'));
    assert.equal(STARTER_FOOTER_KR, freelanceStarterUrl('ko', 'footer_cta'));
    assert.equal(STARTER_RESULT_EN, freelanceStarterUrl('en', 'result_cta'));
    assert.equal(STARTER_FOOTER_EN, freelanceStarterUrl('en', 'footer_cta'));
  });

  it('keeps one result CTA and one footer CTA, with no store-home links', () => {
    const gumroad = [...html.matchAll(/https:\/\/jinkim6\.gumroad\.com[^"']*/g)].map((match) =>
      match[0].replaceAll('&amp;', '&')
    );
    assert.equal(gumroad.length, 2);
    assert.deepEqual(gumroad.sort(), [STARTER_FOOTER_KR, STARTER_RESULT_KR].sort());
    assert.equal(html.includes('https://jinkim6.gumroad.com/?'), false);
    assert.equal(html.includes('utm_campaign=store_home'), false);
    assert.match(html, /id="result-gumroad"/);
    assert.match(html, /id="footer-gumroad"/);
    assert.match(html, /\$0\+ 프리랜서 청구·경비 스타터/);
    assert.match(html, /\$0\+ 프리랜서 스타터/);
  });

  it('links every sitemap URL from the home page and keeps those files on disk', () => {
    const locs = sitemapLocs(sitemap);
    assert.equal(locs.length, 14);
    assert.match(robots, /Sitemap: https:\/\/jinkimshcn\.github\.io\/pdf-local\/sitemap\.xml/);
    const hrefs = [...html.matchAll(/href="(\.\/[^"]*)"/g)].map((match) => match[1]);
    assert.equal(hrefs.includes('./'), true, 'Home self-link missing');
    assert.equal(hrefs.includes('./third-party-licenses/'), true, 'Licenses link missing');
    for (const guide of GUIDES) {
      assert.equal(hrefs.includes(`./guides/${guide.slug}/`), true, `Home missing ./${`guides/${guide.slug}/`}`);
    }
    for (const loc of locs) {
      const file = localPathFor(loc);
      assert.ok(file, `No local file mapping for ${loc}`);
      assert.equal(existsSync(file), true, `Dead sitemap path: ${loc}`);
    }
  });

  it('keeps KR and EN site indexes free of mixed-language guide titles', () => {
    const koBlock = html.match(/<nav class="site-index" id="site-index-ko"[\s\S]*?<\/nav>/);
    const enBlock = html.match(/<nav class="site-index hidden" id="site-index-en"[\s\S]*?<\/nav>/);
    assert.ok(koBlock, 'Missing #site-index-ko');
    assert.ok(enBlock, 'Missing #site-index-en');
    const koTitles = [...koBlock[0].matchAll(/<a href="\.\/guides\/[^"]+">([^<]+)<\/a>/g)].map((match) => match[1]);
    const enTitles = [...enBlock[0].matchAll(/<a href="\.\/guides\/[^"]+">([^<]+)<\/a>/g)].map((match) => match[1]);
    assert.equal(koTitles.length, 6);
    assert.equal(enTitles.length, 6);
    assert.equal(koBlock[0].includes('서드파티 라이선스'), true);
    assert.equal(enBlock[0].includes('Third-party licenses'), true);
    const englishTitles = GUIDES.filter((guide) => guide.lang === 'en').map((guide) => guide.title);
    const koreanTitles = GUIDES.filter((guide) => guide.lang === 'ko').map((guide) => guide.title);
    for (const title of koTitles) {
      assert.equal(/[가-힣]/.test(title), true, `KR site index guide title is not Korean: ${title}`);
      assert.equal(englishTitles.includes(title), false, `KR site index has an English guide title: ${title}`);
    }
    for (const title of enTitles) {
      assert.equal(/[가-힣]/.test(title), false, `EN site index has a Korean guide title: ${title}`);
      assert.equal(koreanTitles.includes(title), false, `EN site index has a Korean guide title: ${title}`);
    }
    for (const guide of GUIDES) {
      const block = guide.lang === 'ko' ? koBlock[0] : enBlock[0];
      assert.equal(block.includes(`href="./guides/${guide.slug}/"`), true, `${guide.slug} missing from its language index`);
      assert.equal(block.includes(`>${guide.title}<`), true, `${guide.slug} title missing from its language index`);
    }
  });

  it('keeps store-home Gumroad URLs out of guides, licenses, generators, and runtime JS', () => {
    const root = fileURLToPath(new URL('..', import.meta.url));
    const files = [
      'index.html',
      'third-party-licenses/index.html',
      'src/site-security.js',
      'src/licenses-page.js',
      'src/main.js',
      'src/starter-links.js',
      'scripts/generate-guides.mjs',
      'scripts/generate-licenses.mjs',
      ...GUIDES.map((guide) => `guides/${guide.slug}/index.html`)
    ];
    for (const relative of files) {
      const source = readFileSync(join(root, relative), 'utf8');
      assert.equal(source.includes('https://jinkim6.gumroad.com/?'), false, `${relative} still has a store-home link`);
      assert.equal(source.includes('utm_campaign=store_home'), false, `${relative} still has store_home campaign`);
    }
    const licensesJs = readFileSync(join(root, 'src/licenses-page.js'), 'utf8');
    assert.equal(licensesJs.includes('freelanceStarterUrl'), true);
    assert.equal(licensesJs.includes('jinkim6.gumroad.com/?'), false);
  });
});
