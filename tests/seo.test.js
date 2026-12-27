import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GUIDES, SITE } from '../src/guides-data.js';
import { STRINGS } from '../src/i18n.js';
import {
  STARTER_FOOTER_KR,
  STARTER_RESULT_KR
} from '../src/starter-links.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');

function jsonLdBlocks(source) {
  return [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
    JSON.parse(match[1])
  );
}

describe('SEO markup, sitemap, and bilingual homepage', () => {
  it('keeps robots, canonical, privacy promise, and a 14-URL sitemap', () => {
    assert.match(html, /<meta name="robots" content="index,follow" \/>/);
    assert.match(html, /<meta name="google-site-verification" content="mxK98tR5WlJCBDQMYTrxXlJ8VPRVt_---oWSYVXvLMU" \/>/);
    assert.match(html, /<link rel="canonical" href="https:\/\/jinkimshcn\.github\.io\/pdf-local\/" \/>/);
    assert.match(html, /100% Local — Your PDFs Never Leave Your Device/);
    assert.match(robots, /Sitemap: https:\/\/jinkimshcn\.github\.io\/pdf-local\/sitemap\.xml/);
    assert.equal((sitemap.match(/<loc>/g) || []).length, 14);
    assert.equal((sitemap.match(/<lastmod>2026-12-27<\/lastmod>/g) || []).length, 14);
    assert.match(robots, /Allow: \//);
    assert.match(sitemap, new RegExp(`<loc>${SITE}/</loc>`));
    assert.match(sitemap, new RegExp(`<loc>${SITE}/third-party-licenses/</loc>`));
    for (const guide of GUIDES) {
      assert.match(sitemap, new RegExp(`<loc>${SITE}/guides/${guide.slug}/</loc>`));
    }
  });

  it('embeds valid WebApplication and FAQPage JSON-LD without fake ratings', () => {
    const blocks = jsonLdBlocks(html);
    assert.equal(blocks.length, 1);
    const graph = blocks[0]['@graph'];
    const app = graph.find((node) => node['@type'] === 'WebApplication');
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    assert.ok(app, 'WebApplication JSON-LD missing');
    assert.ok(faq, 'FAQPage JSON-LD missing');
    assert.equal(app.name, 'PDF Local');
    assert.equal(app.offers.price, '0');
    assert.equal(JSON.stringify(blocks[0]).includes('aggregateRating'), false);
    assert.ok(faq.mainEntity.length >= 8);
    for (const question of faq.mainEntity) {
      assert.ok(html.includes(question.name), `FAQ question missing from HTML: ${question.name}`);
      assert.ok(html.includes(question.acceptedAnswer.text), `FAQ answer missing from HTML: ${question.name}`);
    }
  });

  it('keeps crawlable Korean and English guides and footer sister links', () => {
    const required = [
      '업로드 없이 PDF 병합',
      'PDF 페이지 로컬 분할과 추출',
      'Merge PDF without uploading',
      'Split and extract PDF pages locally',
      '위 도구에서 바로 하기',
      'Try this in the tool above',
      'https://jinkimshcn.github.io/sheetfix-local/',
      'https://jinkimshcn.github.io/devclean-local/',
      'https://jinkimshcn.github.io/imgclean-local/',
      'https://jinkimshcn.github.io/qr-local/',
      'https://jinkimshcn.github.io/kbeauty-local/',
      STARTER_FOOTER_KR.replaceAll('&', '&amp;'),
      STARTER_RESULT_KR.replaceAll('&', '&amp;'),
      './third-party-licenses/',
      '서드파티 라이선스',
      '계약서와 청구서 PDF를 기기 안에서 정리하는 방법',
      'Why 100% browser-local PDF processing matters',
      'Offline PDF workflows for contracts and invoices'
    ];
    for (const text of required) {
      assert.ok(html.includes(text), `Missing crawlable text: ${text}`);
    }
    assert.match(html, /id="guide-ko"/);
    assert.match(html, /id="guide-en"/);
    assert.match(html, /id="seo-guides-ko"/);
    assert.match(html, /\?tab=merge&lang=en|\.\/guides\/merge-pdf-without-uploading\//);
    assert.equal(STRINGS.en.privacyBadge, '100% Local — Your PDFs Never Leave Your Device');
    assert.equal(/fonts\.googleapis|googletagmanager|google-analytics/i.test(html), false);
  });

  it('ships P1 CSP, referrer, social image, landmarks, and result CTAs', () => {
    assert.match(html, /http-equiv="Content-Security-Policy"/);
    assert.match(html, /connect-src 'none'/);
    assert.match(html, /worker-src 'self' blob:/);
    assert.match(html, /<meta name="referrer" content="strict-origin-when-cross-origin" \/>/);
    assert.match(html, /<meta property="og:image" content="https:\/\/jinkimshcn\.github\.io\/pdf-local\/og-card\.png" \/>/);
    assert.match(html, /<meta name="twitter:image" content="https:\/\/jinkimshcn\.github\.io\/pdf-local\/og-card\.png" \/>/);
    assert.match(html, /<section id="tool" tabindex="-1">/);
    assert.match(html, /<nav aria-label="PDF tools"/);
    assert.match(html, /aria-live="polite"/);
    assert.match(html, /role="alert"/);
    assert.match(html, /id="merge-next"/);
    assert.match(html, /utm_medium=result_cta/);
    assert.match(html, /utm_medium=sister_cta/);
    assert.match(html, /utm_campaign=freelance_starter_free/);
    assert.equal(html.includes('https://jinkim6.gumroad.com/?'), false);
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com\/l\//g) || []).length, 2);
    const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
    assert.match(css, /prefers-reduced-motion:\s*reduce/);
    assert.match(css, /:focus-visible/);
    assert.match(css, /min-height:\s*44px/);
    assert.equal(existsSync(new URL('../public/og-card.png', import.meta.url)), true, 'Missing local og-card.png');
  });

  it('keeps headings and labels free of trailing periods', () => {
    const headingMatches = [...html.matchAll(/<(h[1-4]|summary|label)[^>]*>([^<]+)<\/\1>/g)];
    for (const match of headingMatches) {
      const text = match[2].trim();
      if (!text) continue;
      assert.equal(text.endsWith('.'), false, `Heading or label has a trailing period: ${text}`);
    }
    for (const lang of ['en', 'ko']) {
      for (const [key, value] of Object.entries(STRINGS[lang])) {
        if (typeof value !== 'string') continue;
        if (key.startsWith('tab') || key.endsWith('Lead') || key === 'privacyBadge' || key === 'brand') {
          assert.equal(value.endsWith('.'), false, `${lang}.${key} has a trailing period`);
        }
      }
    }
  });
});
