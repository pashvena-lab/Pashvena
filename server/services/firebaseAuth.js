// Verifies a customer's Firebase login token (Identity Toolkit) and returns their uid, or "" if invalid.
const { env } = require("../config/env");

async function uidFromIdToken(idToken) {
  if (!idToken || typeof idToken !== "string") return "";
  try {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.firebaseWebKey}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }), signal: AbortSignal.timeout(8000) });
    const j = await r.json(); return (j && j.users && j.users[0] && j.users[0].localId) || "";
  } catch { return ""; }
}
module.exports = { uidFromIdToken };
