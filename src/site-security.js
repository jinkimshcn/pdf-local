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
export const GUMROAD_HOME = 'https://jinkim6.gumroad.com';

export const SISTER_TOOLS = [
  { slug: 'sheetfix-local', name: 'SheetFix Local', href: 'https://jinkimshcn.github.io/sheetfix-local/' },
  { slug: 'devclean-local', name: 'DevClean Local', href: 'https://jinkimshcn.github.io/devclean-local/' },
  { slug: 'imgclean-local', name: 'ImgClean Local', href: 'https://jinkimshcn.github.io/imgclean-local/' },
  { slug: 'qr-local', name: 'QR Local', href: 'https://jinkimshcn.github.io/qr-local/' },
  { slug: 'kbeauty-local', name: 'K-Beauty Local', href: 'https://jinkimshcn.github.io/kbeauty-local/' }
];

export function gumroadUrl({ medium, campaign, content } = {}) {
  const params = new URLSearchParams({
    utm_source: 'pdf-local',
    utm_medium: medium || 'footer_cta',
    utm_campaign: campaign || 'store_home'
  });
  if (content) params.set('utm_content', content);
  return `${GUMROAD_HOME}/?${params.toString()}`;
}

export function sisterUrl(baseHref, campaign) {
  const params = new URLSearchParams({
    utm_source: 'pdf-local',
    utm_medium: 'sister_cta',
    utm_campaign: campaign || 'footer'
  });
  return `${baseHref}?${params.toString()}`;
}
