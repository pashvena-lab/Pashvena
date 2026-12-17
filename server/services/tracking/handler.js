// Orchestrates one parcel lookup: fetch the courier page, parse it, save history, answer the browser.
const { tables, summaryFrom, eventsFrom, decode } = require("./parse");
const { BASE, get, post, formFor, history } = require("./courier");
const { remember } = require("./history");
const { enabled } = require("../redis");

const RURL = enabled();

async function trackHandler(req, res) {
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
}

module.exports = { trackHandler };
