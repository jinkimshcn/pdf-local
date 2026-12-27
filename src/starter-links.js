export const STARTER_KR =
  'https://jinkim6.gumroad.com/l/2027-kr-free-freelance-invoice-expense-starter';
export const STARTER_EN =
  'https://jinkim6.gumroad.com/l/2027-free-freelance-invoice-expense-starter';
export const STARTER_CAMPAIGN = 'freelance_starter_free';

export const STARTER_RESULT_KR = `${STARTER_KR}?utm_source=pdf-local&utm_medium=result_cta&utm_campaign=${STARTER_CAMPAIGN}&utm_content=kr`;
export const STARTER_FOOTER_KR = `${STARTER_KR}?utm_source=pdf-local&utm_medium=footer_cta&utm_campaign=${STARTER_CAMPAIGN}&utm_content=kr`;
export const STARTER_RESULT_EN = `${STARTER_EN}?utm_source=pdf-local&utm_medium=result_cta&utm_campaign=${STARTER_CAMPAIGN}&utm_content=en`;
export const STARTER_FOOTER_EN = `${STARTER_EN}?utm_source=pdf-local&utm_medium=footer_cta&utm_campaign=${STARTER_CAMPAIGN}&utm_content=en`;

export function freelanceStarterUrl(lang, medium) {
  const isEn = lang === 'en';
  const params = new URLSearchParams({
    utm_source: 'pdf-local',
    utm_medium: medium,
    utm_campaign: STARTER_CAMPAIGN,
    utm_content: isEn ? 'en' : 'kr'
  });
  return `${isEn ? STARTER_EN : STARTER_KR}?${params.toString()}`;
}
