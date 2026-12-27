import { freelanceStarterUrl } from './starter-links.js';

export const CSP_CONTENT = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' blob:",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data: blob:",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'"
].join('; ');

export const OG_IMAGE = 'https://jinkimshcn.github.io/pdf-local/og-card.png';

export const SISTER_TOOLS = [
  { slug: 'sheetfix-local', name: 'SheetFix Local', href: 'https://jinkimshcn.github.io/sheetfix-local/' },
  { slug: 'devclean-local', name: 'DevClean Local', href: 'https://jinkimshcn.github.io/devclean-local/' },
  { slug: 'imgclean-local', name: 'ImgClean Local', href: 'https://jinkimshcn.github.io/imgclean-local/' },
  { slug: 'qr-local', name: 'QR Local', href: 'https://jinkimshcn.github.io/qr-local/' },
  { slug: 'kbeauty-local', name: 'K-Beauty Local', href: 'https://jinkimshcn.github.io/kbeauty-local/' }
];

export function gumroadUrl({ medium, content } = {}) {
  return freelanceStarterUrl(content === 'en' ? 'en' : 'ko', medium || 'footer_cta');
}

export function sisterUrl(baseHref, campaign) {
  const params = new URLSearchParams({
    utm_source: 'pdf-local',
    utm_medium: 'sister_cta',
    utm_campaign: campaign || 'footer'
  });
  return `${baseHref}?${params.toString()}`;
}
