/*
  Pure helpers for fetch-deep-stats, kept separate so they can be tested.

  parseViewText: YouTube's own view labels -> a number.
    "22K views", "1.2M views", "38 million views", "703 thousand views",
    "1,234 views", "No views".

  guardDrops: lifetime numbers do not fall by half overnight. On 12/10/2026
  YouTube stopped giving Shorts view counts to yt-dlp, the script read only
  her two long videos, and the site showed 0 videos past a million for 18
  days. On 12/14 a partial Instagram read halved her views for a day. A
  partial read is not an empty read, so "only fetched keys overwrite" let
  both through. This keeps yesterday's value when today's looks like a
  partial read, and says so.
*/
const UNITS = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 };

export function parseViewText(text) {
  const m = String(text || '').match(/([\d.,]+)\s*(k|m|b|thousand|million|billion)?\s+views?/i);
  if (!m) return /no views/i.test(String(text || '')) ? 0 : NaN;
  const n = parseFloat(m[1].replace(/,/g, ''));
  return Math.round(n * (m[2] ? UNITS[m[2].toLowerCase()] : 1));
}

// Lifetime totals / records: a fall of more than 10% is a partial read.
export const TOTAL_KEYS = [
  'igViews', 'igLikes', 'igReelReach', 'igReelEngagement', 'igMaxReelViews', 'igTopReelReach',
  'ttViews', 'ttTopViews', 'ytTopViews',
];
// "Videos past 1M" counts: losing one can be a deleted video; losing two or
// more, or all of them, is a partial read.
export const COUNT_KEYS = ['igReels1M', 'ttOver1M', 'ytOver1M'];

export function guardDrops(prev, next) {
  const out = { ...next };
  const held = [];
  for (const k of TOTAL_KEYS) {
    if (prev[k] > 0 && k in next && next[k] < prev[k] * 0.9) {
      out[k] = prev[k];
      held.push(k);
    }
  }
  for (const k of COUNT_KEYS) {
    if (prev[k] > 0 && k in next && (next[k] === 0 || prev[k] - next[k] >= 2)) {
      out[k] = prev[k];
      held.push(k);
    }
  }
  return { values: out, held };
}
