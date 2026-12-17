// Tiny req/res doubles for exercising serverless handlers without a server.
function mockRes() {
  const r = { code: 200, headers: {}, body: undefined, status(c) { r.code = c; return r; }, setHeader(k, v) { r.headers[k] = v; return r; }, json(b) { r.body = b; return r; } };
  return r;
}
const mockReq = (o = {}) => ({ method: "GET", headers: {}, query: {}, body: {}, socket: { remoteAddress: "1.2.3.4" }, url: "/api/x", ...o });
module.exports = { mockRes, mockReq };
