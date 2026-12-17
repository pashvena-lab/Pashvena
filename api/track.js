// GET /api/track?awb=… | ?tid=…  — live courier tracking. Logic lives in server/services/tracking.
const { route } = require("../server/lib/http");
const { trackHandler } = require("../server/services/tracking/handler");
const { redis } = require("../server/services/redis");

module.exports = route({ GET: trackHandler }, { checkOrigin: false });
module.exports.redis = redis; // kept for backwards compatibility
