// Talks to the Jetline Couriers public tracking site (cookie jar, form discovery, history page).
const { attr, hidden, decode } = require("./parse");
const BASE = "https://jetlinecouriers.in/";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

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

module.exports = { BASE, get, post, formFor, history };
