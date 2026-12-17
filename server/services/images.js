// Image helpers for try-on: parse data-URLs and safely download the product photo from trusted hosts only.
const TRUSTED = ["pashvena.com", "www.pashvena.com", "res.cloudinary.com", "firebasestorage.googleapis.com"];

function parseDataURL(s) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(s || "");
  return m ? { mime: m[1], data: m[2] } : null;
}
async function garmentFrom(src) {
  const d = parseDataURL(src); if (d) return d;
  let u; try { u = new URL(src); } catch { return null; }
  if (u.protocol !== "https:" || !TRUSTED.includes(u.hostname)) return null;
  const r = await fetch(u, { redirect: "error", signal: AbortSignal.timeout(10000) }); if (!r.ok) return null;
  const mime = (r.headers.get("content-type") || "").split(";")[0];
  if (!/^image\/(jpeg|png|webp)$/.test(mime)) return null;
  const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 6e6) return null;
  return { mime, data: buf.toString("base64") };
}
module.exports = { parseDataURL, garmentFrom, TRUSTED };
