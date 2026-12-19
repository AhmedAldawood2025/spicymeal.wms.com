import type { Lang } from './i18n';

// "19 Dec" / "١٩ ديسمبر" style dates, always on the Gregorian calendar like the website.
export function fmtDate(ymd: string, lang: Lang): string {
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  try {
    return date.toLocaleDateString(lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  } catch {
    return ymd;
  }
}
