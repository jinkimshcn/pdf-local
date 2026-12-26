import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE_PATH, SITE } from '../src/guides-data.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function readText(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8').replace(/^\uFEFF/, '').replace(/\s+$/, '') + '\n';
}

function packageMeta(name) {
  const pkg = JSON.parse(readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8'));
  return { name: pkg.name, version: pkg.version, license: pkg.license };
}

function copyrightLines(text) {
  const lines = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw
      .trim()
      .replace(/^%%Copyright:\s*/, '')
      .replace(/^(?:\/\/|\/\*+|\*+|#+)\s*/, '')
      .replace(/\*\/$/, '')
      .trim();
    if (!line) continue;
    if (/^(?:Copyright\s*(?:©|\([cC]\))|Copyright\s+\d{4}|\(C\)\s+\d{4})/.test(line) && !/[<>]/.test(line)) {
      lines.push(line);
    }
  }
  return [...new Set(lines)];
}

function pdfjsNotice() {
  const source = readText('node_modules/pdfjs-dist/build/pdf.mjs');
  const match = source.match(/\/\*\*[\s\S]*?@licstart[\s\S]*?@licend[\s\S]*?\*\//);
  if (!match) throw new Error('pdfjs-dist copyright notice missing from build/pdf.mjs');
  return match[0].trim() + '\n';
}

function npmLibrary(name, files, extra = {}) {
  const meta = packageMeta(name);
  const texts = files.map((file) => ({
    file: `node_modules/${name}/${file}`,
    text: readText(`node_modules/${name}/${file}`)
  }));
  if (extra.notice) texts.unshift({ file: extra.notice.file, text: extra.notice.text });
  const copyright = [...new Set(texts.flatMap((item) => copyrightLines(item.text)))];
  return {
    id: name.replaceAll('/', '-').replaceAll('@', ''),
    name: meta.name,
    version: meta.version,
    license: extra.license || meta.license,
    shippedWith: extra.shippedWith || null,
    copyright,
    texts
  };
}

function bundledAsset(entry) {
  const host = packageMeta('pdfjs-dist');
  const texts = entry.files.map((file) => ({ file, text: readText(file) }));
  return {
    id: entry.id,
    name: entry.name,
    version: host.version,
    license: entry.license,
    shippedWith: `pdfjs-dist ${host.version}`,
    copyright: [...new Set(texts.flatMap((item) => copyrightLines(item.text)))],
    texts
  };
}

export function collectLibraries() {
  const pdfjs = packageMeta('pdfjs-dist');
  return [
    npmLibrary('pdf-lib', ['LICENSE.md']),
    npmLibrary('pdfjs-dist', ['LICENSE'], {
      notice: { file: 'node_modules/pdfjs-dist/build/pdf.mjs', text: pdfjsNotice() }
    }),
    npmLibrary('@pdf-lib/standard-fonts', ['LICENSE.md']),
    npmLibrary('@pdf-lib/upng', ['LICENSE']),
    npmLibrary('pako', ['LICENSE'], {
      notice: { file: 'node_modules/pako/lib/zlib/README', text: readText('node_modules/pako/lib/zlib/README') }
    }),
    npmLibrary('tslib', ['LICENSE.txt', 'CopyrightNotice.txt']),
    bundledAsset({
      id: 'pdfjs-cmaps',
      name: 'PDF.js CMaps',
      license: 'BSD-3-Clause',
      files: ['node_modules/pdfjs-dist/cmaps/LICENSE']
    }),
    bundledAsset({
      id: 'pdfjs-liberation-fonts',
      name: 'Liberation Fonts',
      license: 'GPL-2.0-only WITH Font-exception',
      files: ['node_modules/pdfjs-dist/standard_fonts/LICENSE_LIBERATION']
    }),
    bundledAsset({
      id: 'pdfjs-foxit-fonts',
      name: 'Foxit PDF standard fonts',
      license: 'BSD-3-Clause',
      files: ['node_modules/pdfjs-dist/standard_fonts/LICENSE_FOXIT']
    }),
    bundledAsset({
      id: 'pdfjs-iccs',
      name: 'PDF.js ICC profiles',
      license: 'CC0-1.0',
      files: ['node_modules/pdfjs-dist/iccs/LICENSE']
    }),
    bundledAsset({
      id: 'pdfjs-jbig2',
      name: 'PDF.js JBIG2 decoder',
      license: 'BSD-3-Clause AND Apache-2.0',
      files: ['node_modules/pdfjs-dist/wasm/LICENSE_PDFJS_JBIG2', 'node_modules/pdfjs-dist/wasm/LICENSE_JBIG2']
    }),
    bundledAsset({
      id: 'pdfjs-openjpeg',
      name: 'OpenJPEG',
      license: 'BSD-2-Clause',
      files: ['node_modules/pdfjs-dist/wasm/LICENSE_PDFJS_OPENJPEG', 'node_modules/pdfjs-dist/wasm/LICENSE_OPENJPEG']
    }),
    bundledAsset({
      id: 'pdfjs-qcms',
      name: 'qcms',
      license: 'MIT',
      files: ['node_modules/pdfjs-dist/wasm/LICENSE_PDFJS_QCMS', 'node_modules/pdfjs-dist/wasm/LICENSE_QCMS']
    }),
    bundledAsset({
      id: 'pdfjs-quickjs',
      name: 'QuickJS',
      license: 'MIT',
      files: ['node_modules/pdfjs-dist/wasm/LICENSE_PDFJS_QUICKJS', 'node_modules/pdfjs-dist/wasm/LICENSE_QUICKJS']
    })
  ].map((library) => {
    if (library.name === 'pdfjs-dist') library.version = pdfjs.version;
    return library;
  });
}

function renderLibrary(library) {
  const copyright = library.copyright.length
    ? library.copyright.map((line) => `<li>${escapeHtml(line)}</li>`).join('\n')
    : '<li class="license-missing" data-license-missing><span data-i18n-en>No separate copyright line in the license file</span><span data-i18n-ko>라이선스 파일에 별도 저작권 문구가 없습니다</span></li>';
  const texts = library.texts
    .map(
      (item) => `<figure class="license-block">
                <figcaption>${escapeHtml(item.file)}</figcaption>
                <pre>${escapeHtml(item.text)}</pre>
              </figure>`
    )
    .join('\n');
  const shipped = library.shippedWith
    ? `<p class="license-shipped"><span data-i18n-en>Shipped with</span><span data-i18n-ko>함께 배포</span> ${escapeHtml(library.shippedWith)}</p>`
    : '';
  return `<article class="license-card" id="${escapeHtml(library.id)}" data-library="${escapeHtml(library.name)}" data-version="${escapeHtml(library.version)}" data-license="${escapeHtml(library.license)}">
            <h2>${escapeHtml(library.name)}</h2>
            <dl class="license-meta">
              <div><dt><span data-i18n-en>Version</span><span data-i18n-ko>버전</span></dt><dd>${escapeHtml(library.version)}</dd></div>
              <div><dt><span data-i18n-en>License</span><span data-i18n-ko>라이선스</span></dt><dd>${escapeHtml(library.license)}</dd></div>
            </dl>
            ${shipped}
            <h3><span data-i18n-en>Copyright notice</span><span data-i18n-ko>저작권 고지</span></h3>
            <ul class="license-copyright">${copyright}</ul>
            <h3><span data-i18n-en>Full license text</span><span data-i18n-ko>라이선스 전문</span></h3>
            ${texts}
          </article>`;
}

function renderPage(libraries) {
  const canonical = `${SITE}/third-party-licenses/`;
  const index = libraries
    .map((library) => `<li><a href="#${escapeHtml(library.id)}">${escapeHtml(library.name)} ${escapeHtml(library.version)}</a> · ${escapeHtml(library.license)}</li>`)
    .join('\n');
  const cards = libraries.map(renderLibrary).join('\n');

  return `<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Third-Party Open-Source Licenses · PDF Local</title>
    <meta name="description" content="Runtime open-source libraries bundled in PDF Local, with exact versions, copyright notices, and full license texts" />
    <meta name="robots" content="index,follow" />
    <meta name="theme-color" content="#0b0d11" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="ko" href="${canonical}?lang=ko" />
    <link rel="alternate" hreflang="en" href="${canonical}?lang=en" />
    <link rel="alternate" hreflang="x-default" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="Third-Party Open-Source Licenses · PDF Local" />
    <meta property="og:description" content="Runtime open-source libraries bundled in PDF Local, with exact versions, copyright notices, and full license texts" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="Third-Party Open-Source Licenses · PDF Local" />
    <meta name="twitter:description" content="Runtime open-source libraries bundled in PDF Local, with exact versions, copyright notices, and full license texts" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/src/styles.css" />
    <noscript>
      <style>
        [data-i18n-en],
        [data-i18n-ko] { display: inline !important; }
        .lang-panel { display: block !important; }
      </style>
    </noscript>
  </head>
  <body class="licenses-page" data-lang="ko">
    <a class="skip" href="#licenses-main"><span data-i18n-ko>본문으로 건너뛰기</span><span data-i18n-en>Skip to licenses</span></a>
    <header class="topbar">
      <div class="wrap topbar-inner">
        <div class="brand-block">
          <a class="brand" href="${BASE_PATH}?lang=ko" id="licenses-home">PDF Local</a>
          <div class="privacy"><span data-i18n-ko>100% 로컬 — PDF가 기기 밖으로 나가지 않습니다</span><span data-i18n-en>100% Local — Your PDFs Never Leave Your Device</span></div>
        </div>
        <div class="top-actions">
          <span class="badge"><span data-i18n-ko>네트워크 요청 없음</span><span data-i18n-en>No network requests</span></span>
          <button class="lang-btn" id="licenses-lang" type="button">EN</button>
        </div>
      </div>
    </header>
    <main class="wrap" id="licenses-main">
      <article class="landing">
        <p class="landing-kicker"><span data-i18n-ko>오픈소스 고지</span><span data-i18n-en>Open-source notices</span></p>
        <h1><span data-i18n-ko>서드파티 오픈소스 라이선스</span><span data-i18n-en>Third-Party Open-Source Licenses</span></h1>
        <p class="landing-lead">
          <span data-i18n-ko>PDF Local에 포함된 런타임 라이브러리와 pdfjs-dist가 함께 배포하는 자산의 버전, 저작권 고지, 라이선스 전문입니다. 문구는 node_modules의 라이선스 파일에서 그대로 옮겼습니다</span>
          <span data-i18n-en>Versions, copyright notices, and full license texts for the runtime libraries bundled in PDF Local and the assets shipped with pdfjs-dist. The wording is copied from the license files in node_modules</span>
        </p>
        <p class="landing-actions">
          <a class="btn" href="${BASE_PATH}?lang=ko" id="licenses-back"><span data-i18n-ko>PDF Local 홈</span><span data-i18n-en>PDF Local home</span></a>
        </p>
        <section>
          <h2><span data-i18n-ko>포함된 라이브러리</span><span data-i18n-en>Bundled libraries</span></h2>
          <ul class="license-index">
            ${index}
          </ul>
        </section>
        ${cards}
      </article>
    </main>
    <footer class="footer">
      <div class="wrap">
        <span data-i18n-ko>PDF Local은 브라우저 전용 유틸리티입니다. 업로드, 계정, 외부 API가 없습니다</span>
        <span data-i18n-en>PDF Local is a browser-only utility. No uploads, accounts, or external APIs</span>
        · <a href="${BASE_PATH}third-party-licenses/" id="licenses-self"><span data-i18n-ko>서드파티 라이선스</span><span data-i18n-en>Third-Party Licenses</span></a>
        · <a href="https://jinkimshcn.github.io/sheetfix-local/" target="_blank" rel="noopener noreferrer">SheetFix Local</a>
        · <a href="https://jinkimshcn.github.io/devclean-local/" target="_blank" rel="noopener noreferrer">DevClean Local</a>
        · <a href="https://jinkimshcn.github.io/imgclean-local/" target="_blank" rel="noopener noreferrer">ImgClean Local</a>
        · <a href="https://jinkimshcn.github.io/qr-local/" target="_blank" rel="noopener noreferrer">QR Local</a>
        · <a href="https://jinkim6.gumroad.com" target="_blank" rel="noopener noreferrer">Gumroad</a>
      </div>
    </footer>
    <script type="module">
      const base = import.meta.env.BASE_URL;
      const params = new URLSearchParams(window.location.search);
      const query = params.get('lang');
      let stored = null;
      try { stored = window.localStorage.getItem('pdf-local-lang'); } catch (error) { stored = null; }
      let lang = query === 'en' || query === 'ko' ? query : stored === 'en' || stored === 'ko' ? stored : (navigator.language || '').toLowerCase().startsWith('ko') ? 'ko' : 'en';
      function apply(next) {
        lang = next;
        document.documentElement.lang = lang;
        document.body.setAttribute('data-lang', lang);
        document.title = lang === 'ko' ? '서드파티 오픈소스 라이선스 · PDF Local' : 'Third-Party Open-Source Licenses · PDF Local';
        const button = document.getElementById('licenses-lang');
        button.textContent = lang === 'ko' ? 'EN' : '한국어';
        button.setAttribute('aria-label', lang === 'ko' ? 'Switch to English' : '한국어로 전환');
        const home = base + '?lang=' + lang;
        document.getElementById('licenses-home').setAttribute('href', home);
        document.getElementById('licenses-back').setAttribute('href', home);
        document.getElementById('licenses-self').setAttribute('href', base + 'third-party-licenses/?lang=' + lang);
        try { window.localStorage.setItem('pdf-local-lang', lang); } catch (error) {}
        const url = new URL(window.location.href);
        url.searchParams.set('lang', lang);
        window.history.replaceState({}, '', url.pathname + url.search);
      }
      document.getElementById('licenses-lang').addEventListener('click', function () {
        apply(lang === 'ko' ? 'en' : 'ko');
      });
      apply(lang);
    </script>
  </body>
</html>
`;
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  const libraries = collectLibraries();
  const outDir = join(root, 'third-party-licenses');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), renderPage(libraries));
  console.log(`generated third-party licenses for ${libraries.length} libraries`);
}
