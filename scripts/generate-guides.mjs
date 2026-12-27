import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES, SITE, getGuide } from '../src/guides-data.js';
import { CSP_CONTENT, OG_IMAGE, gumroadUrl, sisterUrl, SISTER_TOOLS } from '../src/site-security.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function canonicalFor(slug) {
  return `${SITE}/guides/${slug}/`;
}

function renderGuide(guide) {
  const isKo = guide.lang === 'ko';
  const canonical = canonicalFor(guide.slug);
  const pair = getGuide(guide.pair);
  const homeHref = isKo ? '../../?lang=ko' : '../../?lang=en';
  const toolHref = `../../?tab=${guide.tab}&lang=${guide.lang}`;
  const related = guide.related.map((slug) => getGuide(slug)).filter(Boolean);

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: guide.lang,
    url: canonical,
    mainEntity: guide.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a }
    }))
  };

  const howtoLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: guide.howtoTitle,
    inLanguage: guide.lang,
    url: canonical,
    description: guide.description,
    step: guide.howto.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: `${isKo ? '단계' : 'Step'} ${index + 1}`,
      text
    }))
  };

  const causeCards = guide.causes
    .map(
      (cause, index) => `<article class="cause-card">
              <h3>${escapeHtml(cause.title)}</h3>
              <p>${escapeHtml(cause.body)}</p>
              <p class="cause-index">${isKo ? '원인' : 'Cause'} ${index + 1}</p>
            </article>`
    )
    .join('\n');

  const tableHead = guide.tableHeaders.map((header) => `<th>${escapeHtml(header)}</th>`).join('');
  const tableBody = guide.tableRows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('\n');

  const steps = guide.howto.map((step) => `<li>${escapeHtml(step)}</li>`).join('\n');
  const faqs = guide.faq
    .map(
      (item) => `<details>
              <summary>${escapeHtml(item.q)}</summary>
              <p>${escapeHtml(item.a)}</p>
            </details>`
    )
    .join('\n');
  const relatedLinks = related
    .map((item) => `<li><a href="../${item.slug}/">${escapeHtml(item.h1)}</a></li>`)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="${guide.lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta http-equiv="Content-Security-Policy" content="${CSP_CONTENT}" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <title>${escapeHtml(guide.title)} · PDF Local</title>
    <meta name="description" content="${escapeHtml(guide.description)}" />
    <meta name="robots" content="index,follow" />
    <meta name="theme-color" content="#0b0d11" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="${guide.lang}" href="${canonical}" />
    <link rel="alternate" hreflang="${pair.lang}" href="${canonicalFor(pair.slug)}" />
    <link rel="alternate" hreflang="x-default" href="${canonicalFor(guide.lang === 'en' ? guide.slug : pair.slug)}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${escapeHtml(guide.title)}" />
    <meta property="og:description" content="${escapeHtml(guide.description)}" />
    <meta property="og:locale" content="${isKo ? 'ko_KR' : 'en_US'}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(guide.title)}" />
    <meta name="twitter:description" content="${escapeHtml(guide.description)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/src/styles.css" />
    <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
    <script type="application/ld+json">${JSON.stringify(howtoLd)}</script>
  </head>
  <body class="guide-page">
    <a class="skip" href="#guide-main">${isKo ? '본문으로 건너뛰기' : 'Skip to guide'}</a>
    <header class="topbar">
      <div class="wrap topbar-inner">
        <div class="brand-block">
          <a class="brand" href="${homeHref}">PDF Local</a>
          <div class="privacy">${isKo ? '100% 로컬 — PDF가 기기 밖으로 나가지 않습니다' : '100% Local — Your PDFs Never Leave Your Device'}</div>
        </div>
        <div class="top-actions">
          <span class="badge">${isKo ? '네트워크 요청 없음' : 'No network requests'}</span>
          <a class="lang-btn" href="../${pair.slug}/">${isKo ? 'EN' : '한국어'}</a>
        </div>
      </div>
    </header>
    <main class="wrap" id="guide-main" tabindex="-1">
      <article class="landing">
        <p class="landing-kicker">${isKo ? 'PDF 작업 가이드' : 'PDF workflow guide'}</p>
        <h1>${escapeHtml(guide.h1)}</h1>
        <p class="landing-lead">${escapeHtml(guide.lead)}</p>
        <p class="landing-actions">
          <a class="btn btn-primary jump-btn" href="${toolHref}">${escapeHtml(guide.toolLabel)}</a>
          <a class="btn" href="${homeHref}">${isKo ? 'PDF Local 홈' : 'PDF Local home'}</a>
        </p>
        <section>
          <h2>${escapeHtml(guide.causesTitle)}</h2>
          <div class="cause-grid">
            ${causeCards}
          </div>
        </section>
        <section>
          <h2>${escapeHtml(guide.tableTitle)}</h2>
          <div class="guide-table-wrap">
            <table class="guide-table">
              <thead><tr>${tableHead}</tr></thead>
              <tbody>
                ${tableBody}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2>${escapeHtml(guide.howtoTitle)}</h2>
          <ol class="steps">${steps}</ol>
        </section>
        <section class="faq">
          <h2>${isKo ? '자주 묻는 질문' : 'FAQ'}</h2>
          ${faqs}
        </section>
        <section class="related-guides">
          <h2>${isKo ? '관련 가이드' : 'Related guides'}</h2>
          <ul>
            ${relatedLinks}
            <li><a href="${homeHref}">${isKo ? 'PDF Local 홈으로 돌아가기' : 'Back to PDF Local home'}</a></li>
          </ul>
        </section>
      </article>
    </main>
    <footer class="footer">
      <div class="wrap">${isKo ? 'PDF Local은 브라우저 전용 유틸리티입니다. 업로드, 계정, 외부 API가 없습니다' : 'PDF Local is a browser-only utility. No uploads, accounts, or external APIs'}
        <nav class="footer-nav" aria-label="${isKo ? '자매 도구와 무료 스타터' : 'Sister tools and free starter'}">
          <a href="../../third-party-licenses/?lang=${guide.lang}">${isKo ? '서드파티 라이선스' : 'Third-Party Licenses'}</a>
          ${SISTER_TOOLS.map((tool) => `<a href="${sisterUrl(tool.href, 'guide')}" target="_blank" rel="noopener noreferrer">${tool.name}</a>`).join('\n          ')}
          <a href="${gumroadUrl({ medium: 'footer_cta', content: isKo ? 'kr' : 'en' })}" target="_blank" rel="noopener noreferrer">${isKo ? '$0+ 프리랜서 스타터' : '$0+ freelance starter'}</a>
        </nav>
      </div>
    </footer>
  </body>
</html>
`;

  const outDir = join(root, 'guides', guide.slug);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), html);
}

function writeSitemap() {
  const urls = [
    { loc: `${SITE}/`, priority: '1.0' },
    { loc: `${SITE}/third-party-licenses/`, priority: '0.4' },
    ...GUIDES.map((guide) => ({ loc: `${SITE}/guides/${guide.slug}/`, priority: '0.8' }))
  ];
  const body = urls
    .map(
      (item) => `  <url>
    <loc>${item.loc}</loc>
    <lastmod>2026-12-27</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${item.priority}</priority>
  </url>`
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
  writeFileSync(join(root, 'public', 'sitemap.xml'), xml);
}

for (const guide of GUIDES) renderGuide(guide);
writeSitemap();
console.log(`generated ${GUIDES.length} guide pages`);
