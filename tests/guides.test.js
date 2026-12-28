import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GUIDES, SITE } from '../src/guides-data.js';

function jsonLdBlocks(source) {
  return [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
    JSON.parse(match[1])
  );
}

describe('static SEO guide pages', () => {
  it('ships 12 crawlable guide HTML files with canonical, OG, and schema', () => {
    assert.equal(GUIDES.length, 12);
    assert.equal(GUIDES.filter((guide) => guide.lang === 'en').length, 6);
    assert.equal(GUIDES.filter((guide) => guide.lang === 'ko').length, 6);

    const expected = [
      'merge-pdf-without-uploading',
      'merge-pdf-without-uploading-kr',
      'split-extract-pdf-pages-local',
      'split-extract-pdf-pages-local-kr',
      'delete-reorder-pdf-pages-local',
      'delete-reorder-pdf-pages-local-kr',
      'rotate-pdf-pages-local',
      'rotate-pdf-pages-local-kr',
      'images-to-pdf-local',
      'images-to-pdf-local-kr',
      'remove-pdf-metadata-page-numbers',
      'remove-pdf-metadata-page-numbers-kr'
    ];
    assert.deepEqual(
      GUIDES.map((guide) => guide.slug).sort(),
      expected.slice().sort()
    );

    for (const guide of GUIDES) {
      const path = new URL(`../guides/${guide.slug}/index.html`, import.meta.url);
      assert.equal(existsSync(path), true, `Missing source guide ${guide.slug}`);
      const html = readFileSync(path, 'utf8');
      const canonical = `${SITE}/guides/${guide.slug}/`;
      assert.match(html, new RegExp(`<link rel="canonical" href="${canonical}" />`));
      const escapedTitle = guide.title.replaceAll('&', '&amp;');
      assert.equal(html.includes(`<title>${escapedTitle} · PDF Local</title>`), true, `Title missing for ${guide.slug}`);
      assert.match(html, /<meta name="description" /);
      assert.match(html, /<meta property="og:title"/);
      assert.match(html, /<meta property="og:description"/);
      assert.match(html, /<meta property="og:url"/);
      assert.equal(html.includes(guide.h1.replaceAll('&', '&amp;')), true);
      assert.match(html, new RegExp(`href="\\.\\./\\.\\./\\?tab=${guide.tab}&lang=${guide.lang}"`));
      assert.match(html, new RegExp(`href="\\.\\.\\/\\.\\.\\/third-party-licenses/\\?lang=${guide.lang}"`));
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/sheetfix-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/devclean-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/imgclean-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/qr-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/kbeauty-local\//);
      const starterHref =
        guide.lang === 'en'
          ? 'https://jinkim6.gumroad.com/l/2027-free-freelance-invoice-expense-starter?utm_source=pdf-local&utm_medium=footer_cta&utm_campaign=freelance_starter_free&utm_content=en'
          : 'https://jinkim6.gumroad.com/l/2027-kr-free-freelance-invoice-expense-starter?utm_source=pdf-local&utm_medium=footer_cta&utm_campaign=freelance_starter_free&utm_content=kr';
      assert.equal(html.includes(starterHref), true, `${guide.slug} missing language-matched starter footer`);
      assert.equal(html.includes('https://jinkim6.gumroad.com/?'), false, `${guide.slug} still has a store-home link`);
      assert.equal(html.includes('utm_campaign=store_home'), false, `${guide.slug} still has store_home campaign`);
      assert.match(html, /connect-src 'none'/);
      assert.match(html, /og:image/);
      assert.match(html, /id="guide-main" tabindex="-1"/);
      assert.equal(/fonts\.googleapis|googletagmanager|google-analytics|gtag\(/i.test(html), false);
      assert.equal(/<script[^>]+src="https?:/i.test(html), false);

      const blocks = jsonLdBlocks(html);
      assert.equal(blocks.some((block) => block['@type'] === 'FAQPage'), true, `${guide.slug} missing FAQPage`);
      assert.equal(blocks.some((block) => block['@type'] === 'HowTo'), true, `${guide.slug} missing HowTo`);

      const headingMatches = [...html.matchAll(/<(h[1-4]|summary)[^>]*>([^<]+)<\/\1>/g)];
      for (const match of headingMatches) {
        const text = match[2].trim();
        assert.equal(text.endsWith('.'), false, `${guide.slug} heading has a trailing period: ${text}`);
      }

      for (const related of guide.related) {
        assert.match(html, new RegExp(`href="\\.\\./${related}/"`));
      }
    }
  });
});
