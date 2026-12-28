import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { collectLibraries } from '../scripts/generate-licenses.mjs';
import { SITE } from '../src/guides-data.js';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

describe('third-party licenses page', () => {
  it('lists every bundled runtime library with version, copyright, and full license text', () => {
    const path = new URL('../third-party-licenses/index.html', import.meta.url);
    assert.equal(existsSync(path), true, 'Missing third-party licenses page');
    const html = readFileSync(path, 'utf8');
    const libraries = collectLibraries();

    assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}/third-party-licenses/" />`));
    assert.match(html, /Third-Party Open-Source Licenses/);
    assert.match(html, /connect-src 'none'/);
    assert.match(html, /kbeauty-local/);
    assert.match(html, /utm_medium=footer_cta/);
    assert.equal(
      html.includes(
        'https://jinkim6.gumroad.com/l/2027-kr-free-freelance-invoice-expense-starter?utm_source=pdf-local&utm_medium=footer_cta&utm_campaign=freelance_starter_free&utm_content=kr'
      ),
      true,
      'Licenses page missing KR starter footer'
    );
    assert.equal(html.includes('https://jinkim6.gumroad.com/?'), false, 'Licenses page still has a store-home link');
    assert.equal(html.includes('utm_campaign=store_home'), false, 'Licenses page still has store_home campaign');
    assert.match(html, /id="licenses-main" tabindex="-1"/);
    assert.match(html, /src="\/src\/licenses-page.js"/);
    assert.match(html, /서드파티 오픈소스 라이선스/);
    assert.equal(/fonts\.googleapis|googletagmanager|google-analytics|posthog|gtag\(/i.test(html), false);
    assert.equal(/<script[^>]+src="https?:/i.test(html), false);

    const required = ['pdf-lib', 'pdfjs-dist', '@pdf-lib/standard-fonts', '@pdf-lib/upng', 'pako', 'tslib'];
    for (const name of required) {
      assert.equal(libraries.some((library) => library.name === name), true, `Missing runtime library ${name}`);
    }

    for (const library of libraries) {
      assert.match(html, new RegExp(`data-library="${library.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
      assert.match(html, new RegExp(`data-version="${library.version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
      assert.equal(html.includes(escapeHtml(library.license)), true, `License name missing for ${library.name}`);
      for (const notice of library.copyright) {
        assert.equal(html.includes(escapeHtml(notice)), true, `Copyright notice missing for ${library.name}: ${notice}`);
      }
      for (const item of library.texts) {
        assert.equal(html.includes(escapeHtml(item.text)), true, `Full license text missing for ${library.name} from ${item.file}`);
      }
    }

    const headingMatches = [...html.matchAll(/<(h[1-4])[^>]*>([\s\S]*?)<\/\1>/g)];
    for (const match of headingMatches) {
      const text = match[2].replace(/<[^>]+>/g, '').trim();
      if (!text) continue;
      assert.equal(text.endsWith('.'), false, `Heading has a trailing period: ${text}`);
    }
  });
});
