// Pashvena virtual try-on: the customer's photo + the product photo -> Gemini -> picture of them wearing it.
// Needs the Vercel environment variable GEMINI_API_KEY (set in Vercel, never in code).

const FIREBASE_WEB_KEY = "AIzaSyCmOu04X7U9ZzAaJDPbxymE45N6TQM-b2w"; // public web key, used only to check the customer's login
const MODELS = (process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-lite-image,gemini-3.1-flash-image-preview,gemini-2.5-flash-image").split(",").map(s => s.trim()).filter(Boolean);
const DAILY = Number(process.env.TRYON_DAILY_LIMIT || 5);
const ALLOWED_ORIGINS = ["https://pashvena.com", "https://www.pashvena.com"];
const seen = new Map(); // per-instance daily counter (backup to the limit in Google Cloud)

const send = (res, code, body) => { res.status(code).setHeader("Cache-Control", "no-store"); res.json(body); };

function parseDataURL(s) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(s || "");
  return m ? { mime: m[1], data: m[2] } : null;
}
async function garmentFrom(src) {
  const d = parseDataURL(src); if (d) return d;
  let u; try { u = new URL(src); } catch { return null; }
  const okHost = u.protocol === "https:" && (["pashvena.com", "www.pashvena.com", "res.cloudinary.com", "firebasestorage.googleapis.com"].includes(u.hostname));
  if (!okHost) return null;
  const r = await fetch(u, { redirect: "error" }); if (!r.ok) return null;
  const mime = (r.headers.get("content-type") || "").split(";")[0];
  if (!/^image\/(jpeg|png|webp)$/.test(mime)) return null;
  const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 6e6) return null;
  return { mime, data: buf.toString("base64") };
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") return send(res, 200, { ready: !!process.env.GEMINI_API_KEY, billing: process.env.TRYON_BILLING === "on", limit: DAILY });
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  const origin = req.headers.origin || "";
  if (origin && !ALLOWED_ORIGINS.includes(origin) && !/\.vercel\.app$/.test(new URL(origin).hostname)) return send(res, 403, { error: "Not allowed" });
  if (!process.env.GEMINI_API_KEY) return send(res, 503, { error: "Try-on is not switched on yet." });

  const { idToken, person, garment, product } = req.body || {};
  // 1. Only logged-in customers
  let uid = "";
  try {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_WEB_KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }) });
    const j = await r.json(); uid = j && j.users && j.users[0] && j.users[0].localId || "";
  } catch {}
  if (!uid) return send(res, 401, { error: "Please log in to try it on." });
  // 2. Daily limit per customer
  const day = new Date().toISOString().slice(0, 10), key = uid + ":" + day, n = seen.get(key) || 0;
  if (n >= DAILY) return send(res, 429, { error: `You've used your ${DAILY} try-ons for today. Please come back tomorrow.` });
  // 3. Pictures
  const p = parseDataURL(person);
  if (!p || p.data.length > 4e6) return send(res, 400, { error: "Please upload a clear photo (JPG or PNG)." });
  const g = await garmentFrom(garment).catch(() => null);
  if (!g) return send(res, 400, { error: "This product's photo can't be used for try-on." });
  const name = String(product || "this outfit").slice(0, 120);
  const prompt = `Virtual try-on for an online clothing store.
Picture 1 is the customer. Picture 2 is the product: "${name}".
Create a photorealistic photo of the SAME person from picture 1 wearing the EXACT garment from picture 2.
Rules:
- Keep the person identical: same face, skin tone, hair, body shape, pose and background as picture 1.
- Keep the garment 100% identical to picture 2: same colours, same embroidery pattern and placement, same fabric texture, borders and dupatta. Do not invent, simplify or change any design detail.
- Natural fit and drape for the person's body, realistic folds, shadows and lighting that match picture 1.
- Modest, respectful result. Full outfit visible where the photo allows.
- No text, no logo, no watermark, no extra people.`;
  // 4. Ask Gemini (first model that works)
  let lastErr = "";
  for (const model of MODELS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }, { inline_data: { mime_type: p.mime, data: p.data } }, { inline_data: { mime_type: g.mime, data: g.data } }] }],
          generationConfig: { responseModalities: ["IMAGE"] }
        })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { lastErr = (j.error && j.error.message) || ("HTTP " + r.status); if ([400,403,404,429].includes(r.status)) continue; break; }
      const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      const img = parts.find(x => x.inlineData || x.inline_data);
      if (!img) { lastErr = (j.candidates && j.candidates[0] && j.candidates[0].finishReason) || "No picture returned"; continue; }
      const d = img.inlineData || img.inline_data;
      seen.set(key, n + 1);
      return send(res, 200, { image: `data:${d.mimeType || d.mime_type || "image/png"};base64,${d.data}`, left: DAILY - n - 1, model });
    } catch (e) { lastErr = String(e && e.message || e); }
  }
  console.error("tryon failed", lastErr);
  return send(res, 502, { error: "We couldn't create the picture this time. Please try a different photo (standing, good light, plain background).", detail: lastErr.slice(0, 200) });
};
