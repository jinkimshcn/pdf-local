const base = import.meta.env.BASE_URL;
const params = new URLSearchParams(window.location.search);
const query = params.get('lang');
let stored = null;
try {
  stored = window.localStorage.getItem('pdf-local-lang');
} catch {
  stored = null;
}
let lang =
  query === 'en' || query === 'ko'
    ? query
    : stored === 'en' || stored === 'ko'
      ? stored
      : (navigator.language || '').toLowerCase().startsWith('ko')
        ? 'ko'
        : 'en';

function gumroadHref(nextLang) {
  const search = new URLSearchParams({
    utm_source: 'pdf-local',
    utm_medium: 'footer_cta',
    utm_campaign: 'store_home',
    utm_content: nextLang === 'en' ? 'en' : 'kr'
  });
  return `https://jinkim6.gumroad.com/?${search.toString()}`;
}

function apply(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.body.setAttribute('data-lang', lang);
  document.title = lang === 'ko' ? '서드파티 오픈소스 라이선스 · PDF Local' : 'Third-Party Open-Source Licenses · PDF Local';
  const button = document.getElementById('licenses-lang');
  button.textContent = lang === 'ko' ? 'EN' : '한국어';
  button.setAttribute('aria-label', lang === 'ko' ? 'Switch to English' : '한국어로 전환');
  const home = `${base}?lang=${lang}`;
  document.getElementById('licenses-home').setAttribute('href', home);
  document.getElementById('licenses-back').setAttribute('href', home);
  document.getElementById('licenses-self').setAttribute('href', `${base}third-party-licenses/?lang=${lang}`);
  const gumroad = document.getElementById('licenses-gumroad');
  if (gumroad) gumroad.setAttribute('href', gumroadHref(lang));
  try {
    window.localStorage.setItem('pdf-local-lang', lang);
  } catch {
    /* private mode */
  }
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState({}, '', url.pathname + url.search);
}

document.getElementById('licenses-lang').addEventListener('click', () => {
  apply(lang === 'ko' ? 'en' : 'ko');
});
apply(lang);
