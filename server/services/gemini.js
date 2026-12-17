// Gemini image generation for the virtual try-on. Tries each configured model until one returns a picture.
const { env } = require("../config/env");

const buildPrompt = name => `Virtual try-on for an online clothing store.
Picture 1 is the customer. Picture 2 is the product: "${name}".
Create a photorealistic photo of the SAME person from picture 1 wearing the EXACT garment from picture 2.
Rules:
- Keep the person identical: same face, skin tone, hair, body shape, pose and background as picture 1.
- Keep the garment 100% identical to picture 2: same colours, same embroidery pattern and placement, same fabric texture, borders and dupatta. Do not invent, simplify or change any design detail.
- Natural fit and drape for the person's body, realistic folds, shadows and lighting that match picture 1.
- Modest, respectful result. Full outfit visible where the photo allows.
- No text, no logo, no watermark, no extra people.`;

// -> { image: "data:…", model } or { error }
async function tryOn({ person, garment, name }) {
  let lastErr = "";
  for (const model of env.geminiModels) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST", signal: AbortSignal.timeout(55000),
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.geminiKey },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: buildPrompt(name) }, { inline_data: { mime_type: person.mime, data: person.data } }, { inline_data: { mime_type: garment.mime, data: garment.data } }] }],
          generationConfig: { responseModalities: ["IMAGE"] },
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { lastErr = (j.error && j.error.message) || ("HTTP " + r.status); if ([400, 403, 404, 429].includes(r.status)) continue; break; }
      const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      const img = parts.find(x => x.inlineData || x.inline_data);
      if (!img) { lastErr = (j.candidates && j.candidates[0] && j.candidates[0].finishReason) || "No picture returned"; continue; }
      const d = img.inlineData || img.inline_data;
      return { image: `data:${d.mimeType || d.mime_type || "image/png"};base64,${d.data}`, model };
    } catch (e) { lastErr = String(e && e.message || e); }
  }
  return { error: lastErr };
}
module.exports = { tryOn, buildPrompt };
