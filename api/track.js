// Live courier tracking for Pashvena (Jetline Couriers). Reads the courier's public tracking page and returns clean updates.
const BASE = "https://jetlinecouriers.in/";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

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

async function get(url, jar) {
  const r = await fetch(url, { headers: { "User-Agent": UA, "Accept": "text/html", ...(jar.c ? { Cookie: jar.c } : {}) }, redirect: "follow" });
  const sc = r.headers.get("set-cookie"); if (sc) jar.c = sc.split(/,(?=[^;]+=)/).map(s => s.split(";")[0]).join("; ");
  return { html: await r.text(), url: r.url };
}
async function post(url, fields, jar) {
  const body = new URLSearchParams(fields).toString();
  const r = await fetch(url, { method: "POST", headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded", "Accept": "text/html", Referer: url, ...(jar.c ? { Cookie: jar.c } : {}) }, body, redirect: "follow" });
  const sc = r.headers.get("set-cookie"); if (sc) jar.c = sc.split(/,(?=[^;]+=)/).map(s => s.split(";")[0]).join("; ");
  return { html: await r.text(), url: r.url };
}
function formFor(html, want) {
  const forms = html.match(/<form\b[\s\S]*?<\/form>/gi) || [html];
  const f = forms.find(x => /awb/i.test(x)) || forms[0];
  const inputs = f.match(/<input\b[^>]*>/gi) || [];
  const texts = inputs.filter(t => /type\s*=\s*["']?(text|search|number|tel)/i.test(t) || !/type\s*=/i.test(t));
  const awbIn = texts.find(t => /awb|track|docket|cn/i.test(attr(t, "name") + attr(t, "id") + attr(t, "placeholder"))) || texts.find(t => !/pin|user|pass|login/i.test(attr(t, "name") + attr(t, "id")));
  const btns = inputs.filter(t => /type\s*=\s*["']?(submit|image|button)/i.test(t));
  const btn = btns.find(t => /track|search|go|awb/i.test(attr(t, "name") + attr(t, "id") + attr(t, "value")) && !/pin|login|serv/i.test(attr(t, "name") + attr(t, "id") + attr(t, "value"))) || btns[0];
  const fields = hidden(html); if (awbIn) fields[attr(awbIn, "name")] = want; if (btn && attr(btn, "name")) fields[attr(btn, "name")] = attr(btn, "value") || "Track";
  const action = attr(f.match(/<form\b[^>]*>/i)?.[0] || "", "action") || "track.aspx";
  return { fields, action: new URL(action.replace(/&amp;/g, "&"), BASE).href, found: !!awbIn };
}
async function history(page, jar) {
  const links = page.html.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi) || [];
  const a = links.find(x => /history/i.test(decode(x)));
  if (!a) return null;
  const ent = x => x.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"');
  const tag = a.match(/<a\b[^>]*>/i)[0], href = ent(attr(tag, "href")), oc = ent(attr(tag, "onclick"));
  const pb = /__doPostBack\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]*)['"]/.exec(href + " " + oc);
  if (pb) { const f = hidden(page.html); f.__EVENTTARGET = pb[1]; f.__EVENTARGUMENT = pb[2]; return post(page.url, f, jar); }
  const w = /(?:window\.open|location\.href\s*=)\s*\(?\s*['"]([^'"]+)['"]/.exec(oc + " " + href);
  const u = w ? w[1] : (href && !/^javascript:|^#/.test(href) ? href : "");
  return u ? get(new URL(u, page.url).href, jar) : null;
}


// ---- saved history (Upstash Redis via Vercel Storage). Works only when the store is connected; otherwise skipped.
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
async function redis(cmd) {
  if (!RURL || !RTOK) return null;
  const r = await fetch(RURL, { method: "POST", headers: { Authorization: "Bearer " + RTOK, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({})); return j.result;
}
const istDay = () => { const d = new Date(Date.now() + 5.5 * 3600e3); return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()]; };
const sameDay = (s, [d, m, y]) => { const x = /(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/.exec(s || ""); return x && +x[1] === d && +x[2] === m && +String(x[3]).padStart(4, "20") === y; };
async function remember(awb, summary, events) {
  if (!RURL || !awb) return events;
  try {
    const key = "trk:" + awb, old = JSON.parse((await redis(["GET", key])) || "null") || { events: [] };
    const seen = {}; (old.events || []).forEach(e => { seen[e.date + "|" + e.status + "|" + e.location] = e.seen; });
    const now = new Date().toISOString(), first = !(old.events || []).length;
    const out = events.map(e => { const k = e.date + "|" + e.status + "|" + e.location; let t = seen[k];
      if (t === undefined) t = first ? null : now;
      return { ...e, seen: t || null }; });
    await redis(["SET", key, JSON.stringify({ summary, events: out, checked: now }), "EX", 60 * 60 * 24 * 90]);
    const done = /deliver/i.test((out[0] && out[0].status) || summary.status || "") && !/out for|undeliver|not deliver/i.test((out[0] && out[0].status) || "");
    await redis(done ? ["SREM", "trk:active", awb] : ["SADD", "trk:active", awb]);
    return out;
  } catch (e) { return events; }
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  const q = req.query || {}, awb = String(q.awb || "").replace(/\s/g, ""), tid = String(q.tid || "").trim(), debug = q.debug === "1";
  if (!/^\d{5,15}$/.test(awb) && !/^[A-Za-z0-9+/=_-]{8,80}$/.test(tid)) return res.status(400).json({ error: "Please enter a valid tracking number." });
  const jar = {}; let page, how = "";
  try {
    if (tid) { page = await get(BASE + "track.aspx?trackId=" + encodeURIComponent(tid), jar); how = "trackId"; }
    else {
      const first = await get(BASE + "track.aspx", jar);
      const f = formFor(first.html, awb);
      page = await post(f.action, f.fields, jar); how = "form" + (f.found ? "" : "?");
      if (!summaryFrom(tables(page.html))) { const g = await get(BASE + "track.aspx?awb=" + encodeURIComponent(awb), jar); if (summaryFrom(tables(g.html))) { page = g; how = "awb-param"; } }
    }
    let tbls = tables(page.html), summary = summaryFrom(tbls), events = eventsFrom(tbls), histHow = "";
    if (summary && events.length < 2) { try { const h = await history(page, jar); if (h) { const ev = eventsFrom(tables(h.html)); if (ev.length) { events = ev; histHow = "history"; } if (debug) tbls = tbls.concat(tables(h.html)); } } catch (e) { histHow = "history-failed"; } }
    if (!summary && !events.length) return res.status(404).json({ error: "We couldn't find this tracking number yet. If it was just booked, please check again in a few hours.", ...(debug ? { how, sample: decode(page.html).slice(0, 1500) } : {}) });
    events = await remember(String((summary && summary.awb) || awb || "").replace(/\D/g, ""), summary || {}, events);
    return res.status(200).json({ courier: "Jetline Couriers", summary, events, saved: !!RURL, link: tid ? BASE + "track.aspx?trackId=" + encodeURIComponent(tid) : BASE + "track.aspx", ...(debug ? { how, histHow, tables: tbls.slice(0, 8) } : {}) });
  } catch (e) {
    return res.status(502).json({ error: "The courier's tracking is not responding right now. Please try again in a few minutes.", ...(debug ? { detail: String(e && e.message || e) } : {}) });
  }
};

module.exports.redis = redis;
