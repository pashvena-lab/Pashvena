// Live exchange rates (₹ per 1 unit), memoised for 6 hours per instance so visitors don't each hit the upstream APIs.
const WANT = ["USD","EUR","GBP","AED","CAD","AUD","NZD","CHF","SEK","NOK","DKK","PLN","SAR","QAR","KWD","OMR","BHD","SGD","MYR","JPY"];
const TTL = 6 * 3600e3;
let cache = null;

const invert = (r) => { const out = {}; WANT.forEach(c => { if (r[c]) out[c] = +(1 / r[c]).toFixed(4); }); return out; };
const SOURCES = [
  ["open.er-api.com", "https://open.er-api.com/v6/latest/INR", j => j && j.result === "success" && j.rates],
  ["frankfurter.app", "https://api.frankfurter.app/latest?from=INR", j => j && j.rates],
];

async function getRates() {
  if (cache && Date.now() - cache.at < TTL) return cache;
  for (const [src, url, pick] of SOURCES) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(5000) }); const rates = pick(await r.json());
      if (rates) return (cache = { rates: invert(rates), src, at: Date.now() });
    } catch {}
  }
  return cache; // stale copy if every source failed, else null
}
module.exports = { getRates, WANT, invert };
