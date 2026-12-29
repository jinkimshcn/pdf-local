import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS } from '../src/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

describe('first-screen UX and local example flow', () => {
  it('ships a benefit headline, trust chips, and a try-example action', () => {
    assert.match(html, /id="try-example"/);
    assert.match(html, /data-i18n="heroTitle"/);
    assert.match(html, /class="trust-chips"/);
    assert.equal(STRINGS.en.heroTitle, 'Merge and split PDFs on this device');
    assert.equal(STRINGS.ko.heroTitle, '업로드 없이 이 기기에서 PDF 병합·분할');
    assert.equal(STRINGS.en.tryExample, 'Try an example');
    assert.equal(STRINGS.ko.tryExample, '예시로 바로 해보기');
    assert.equal(STRINGS.en.heroTitle.endsWith('.'), false);
    assert.equal(STRINGS.ko.heroTitle.endsWith('.'), false);
  });

  it('keeps a result card and download-again control for each tool', () => {
    for (const prefix of ['merge', 'split', 'organize', 'img', 'clean']) {
      assert.match(html, new RegExp(`id="${prefix}-result"`));
      assert.match(html, new RegExp(`id="${prefix}-download"`));
    }
    assert.match(html, /id="merge-try"/);
    assert.match(main, /runExample/);
    assert.match(main, /showResult/);
  });

  it('does not introduce external fonts, trackers, or a banned radial palette', () => {
    assert.equal(/fonts\.googleapis|googletagmanager|google-analytics|gtag\(/i.test(html), false);
    assert.equal(/radial-gradient|sunburst|conic-gradient/i.test(css), false);
    assert.match(html, /connect-src 'none'/);
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com\/l\//g) || []).length, 2);
  });

  it('keeps every English UI string free of Hangul', () => {
    const hangul = /[\uAC00-\uD7A3\u3131-\u318E]/;
    for (const [key, value] of Object.entries(STRINGS.en)) {
      if (typeof value !== 'string') continue;
      assert.equal(hangul.test(value), false, `EN.${key} contains Hangul: ${value}`);
    }
    assert.equal(STRINGS.en.langSwitch, 'KR');
  });

  it('keeps one filled primary file action on the empty first screen', () => {
    const hero = html.match(/<section class="hero">[\s\S]*?<\/section>/);
    assert.ok(hero, 'Hero missing');
    assert.equal(hero[0].includes('btn-primary'), false, 'Hero try-example should stay secondary');
    assert.match(html, /id="merge-drop"[\s\S]*file-btn-primary/);
    assert.equal(html.includes('hero-kicker'), false, 'Brand kicker under the header should stay removed');
    assert.match(css, /word-break:\s*keep-all/);
  });
});
