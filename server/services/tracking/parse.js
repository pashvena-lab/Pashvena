// Pure HTML parsing helpers for the courier tracking page (no network, easy to unit-test).
const decode = s => String(s || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, " ").trim();
const attr = (tag, name) => { const m = new RegExp(name + `\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag); return m ? (m[2] ?? m[3] ?? m[4] ?? "") : ""; };

function tables(html) {
  const out = [];
  const re = /<table\b[\s\S]*?<\/table>/gi; let m;
  while ((m = re.exec(html))) {
    const t = m[0].replace(/^<table\b[^>]*>/i, "");
    if (/<table\b/i.test(t)) continue; // only innermost tables
    const rows = [];
    (t.match(/<tr\b[\s\S]*?<\/tr>/gi) || []).forEach(tr => {
      const raw = tr.match(/<t[hd]\b[\s\S]*?<\/t[hd]>/gi) || [], cells = raw.map(decode);
      if (cells.some(c => c)) { cells.raw = raw; rows.push(cells); }
    });
    if (rows.length) out.push(rows);
  }
  return out;
}
function hidden(html) {
  const f = {};
  (html.match(/<input\b[^>]*>/gi) || []).forEach(tag => { if (/type\s*=\s*["']?hidden/i.test(tag)) { const n = attr(tag, "name"); if (n) f[n] = attr(tag, "value"); } });
  return f;
}
const pick = (hdr, re) => hdr.findIndex(h => re.test(h));

function summaryFrom(tbls) {
  for (const t of tbls) {
    const hi = t.findIndex(r => r.some(c => /awb/i.test(c)) && r.some(c => /status|destination|origin/i.test(c)));
    if (hi >= 0 && t[hi + 1]) {
      const h = t[hi].map(s => s.toLowerCase()), d = t[hi + 1], g = re => { const i = pick(h, re); return i >= 0 ? d[i] || "" : ""; };
      return { awb: g(/awb/), booked: g(/book/), origin: g(/origin|from/), destination: g(/dest|to\b/), status: g(/^status$|current status|^status\b(?!.*date)/), statusDate: (()=>{const i=h.findIndex(x=>/date/.test(x)&&!/book/.test(x));return i>=0?d[i]||"":""})() };
    }
  }
  // label/value layout
  const flat = tbls.flat(); const s = {};
  flat.forEach(r => { for (let i = 0; i + 1 < r.length; i += 1) { const k = r[i].toLowerCase(), v = r[i + 1]; if (!v) continue;
    if (/awb/.test(k) && !s.awb) s.awb = v; else if (/book/.test(k) && !s.booked) s.booked = v; else if (/origin/.test(k) && !s.origin) s.origin = v; else if (/destination/.test(k) && !s.destination) s.destination = v; else if (/^status|current status/.test(k) && !s.status) s.status = v; } });
  return Object.keys(s).length ? s : null;
}
const DATE = /\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/, TIME = /\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:[AP]M)?\b/i;
function cardEvent(raw) {
  const parts = raw.replace(/<br\s*\/?>/gi, "\n").split(/<\/?(?:div|p|span|li|b|strong|small|h\d|td|th|i|em|label)\b[^>]*>|\n/i).map(decode).map(x => x.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, "").trim()).filter(Boolean);
  const di = parts.findIndex(x => DATE.test(x)); if (di < 0) return null;
  const date = parts[di].match(DATE)[0], tm = parts.join(" ").match(TIME);
  const rest = parts.filter((x, i) => i !== di && x !== date);
  const status = rest.length ? rest[rest.length - 1] : "", location = rest.slice(0, -1).join(" ").replace(/\s+/g, " ").trim();
  return { date, time: tm ? tm[0] : "", location, status };
}
function cardsFrom(tbls) {
  let best = [];
  for (const t of tbls) {
    const ev = t.filter(r => r.length === 1 && DATE.test(r[0])).map(r => cardEvent(r.raw[0])).filter(Boolean);
    if (ev.length > best.length) best = ev;
  }
  return best;
}
function eventsFrom(tbls) {
  const cards = cardsFrom(tbls); if (cards.length) return cards;
  let best = null;
  for (const t of tbls) {
    const hi = t.findIndex(r => r.some(c => /date/i.test(c)) && r.some(c => /status|activity|remark|detail|event|location|branch|station|city/i.test(c)));
    if (hi < 0 || t.length - hi < 2) continue;
    const h = t[hi].map(s => s.toLowerCase());
    if (h.some(c => /awb/.test(c))) continue;
    const di = pick(h, /date/), ti = pick(h, /time/), li = pick(h, /location|branch|station|city|place|hub|office/), si = pick(h, /status|activity|remark|detail|event|description/);
    const ev = t.slice(hi + 1).filter(r => r.length >= 2).map(r => ({ date: r[di] || "", time: ti >= 0 ? r[ti] || "" : "", location: li >= 0 ? r[li] || "" : "", status: si >= 0 ? r[si] || "" : r.filter((_, i) => i !== di && i !== ti && i !== li).join(" · ") })).filter(e => e.date || e.status);
    if (ev.length && (!best || ev.length > best.length)) best = ev;
  }
  return best || [];
}

module.exports = { decode, attr, tables, hidden, pick, summaryFrom, cardEvent, cardsFrom, eventsFrom };
