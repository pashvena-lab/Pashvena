// Live exchange rates (₹ per 1 unit of each currency) + the visitor's country from Vercel. Cached for 6 hours.
const WANT = ["USD","EUR","GBP","AED","CAD","AUD","NZD","CHF","SEK","NOK","DKK","PLN","SAR","QAR","KWD","OMR","BHD","SGD","MYR","JPY"];
module.exports = async function handler(req, res) {
  const country = String(req.headers["x-vercel-ip-country"] || "").toUpperCase().slice(0, 2);
  let rates = null, src = "";
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/INR"); const j = await r.json();
    if (j && j.result === "success" && j.rates) { rates = {}; WANT.forEach(c => { if (j.rates[c]) rates[c] = +(1 / j.rates[c]).toFixed(4); }); src = "open.er-api.com"; }
  } catch (e) {}
  if (!rates) {
    try {
      const r = await fetch("https://api.frankfurter.app/latest?from=INR"); const j = await r.json();
      if (j && j.rates) { rates = {}; WANT.forEach(c => { if (j.rates[c]) rates[c] = +(1 / j.rates[c]).toFixed(4); }); src = "frankfurter.app"; }
    } catch (e) {}
  }
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("CDN-Cache-Control", "no-store");
  res.status(200).json({ country, rates: rates || null, src, at: new Date().toISOString() });
};
