// Number and text formatting, shared by the web app and the WhatsApp bot.
import { fromDsm } from './calc.js';

// Farmers may type Arabic-Indic digits (٣٠) or 1,500. Turn them into a normal number.
export function parseNum(text) {
  const western = String(text)
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/٫/g, '.')
    .replace(/,/g, '')
    .trim();
  if (!western) return NaN;
  const n = Number(western);
  return Number.isFinite(n) && n > 0 ? n : NaN;
}

// "6000", "6000 ppm", "12 mS/cm", "12000 µS". Returns { value, unit } (unit may be null).
export function parseSalt(text) {
  const s = String(text).trim();
  const m = s.match(/^(.*?)(ppm|µs\/?(?:cm)?|μs\/?(?:cm)?|us\/?(?:cm)?|ms\/?(?:cm)?|ds\/?m)?\s*$/i);
  if (!m) return { value: NaN, unit: null };
  const tag = (m[2] || '').toLowerCase();
  const unit = !tag ? null : tag === 'ppm' ? 'ppm' : /^(µ|μ|u)/.test(tag) ? 'uS' : 'mS';
  return { value: parseNum(m[1]), unit };
}

export function makeFormat(lang, t) {
  const fmtNum = (n, digits = 0) =>
    Number(n).toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  const nice = n => (n >= 1000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : Math.round(n));
  const fmtL = n => fmtNum(nice(n));
  const pct = x => `${Math.round(x * 100)}%`;
  // "1 bucket", "1.5 buckets", "١ سطل"
  const bucketWord = n => lang === 'ar'
    ? `${fmtNum(n, 1)} ${n <= 1 ? 'سطل' : 'سطول'}`
    : `${fmtNum(n, 1)} ${n === 1 ? 'bucket' : 'buckets'}`;
  const fmtSalt = (dsm, unit) => fmtNum(fromDsm(dsm, unit), unit === 'mS' ? 2 : 0);
  const fmtDist = m => (m >= 1000 ? `${fmtNum(m / 1000, 1)} km` : `${fmtNum(Math.round(m / 10) * 10)} m`);
  const unitLabel = unit => t(`unit_${unit}`);
  const cropName = crop => t({ dates: 'cropDates', alfalfa: 'cropAlfalfa', vegetables: 'cropVegetables' }[crop]);
  return { fmtNum, fmtL, pct, bucketWord, fmtSalt, fmtDist, unitLabel, cropName };
}
