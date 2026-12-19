import http from 'node:http';
import { timingSafeEqual, randomBytes } from 'node:crypto';
import { WiFiRouter } from '@gibme/starlink/wifirouter';
import { Dishy } from '@gibme/starlink/dishy';

const HOST = process.env.BRIDGE_HOST || '127.0.0.1';
const PORT = Number(process.env.BRIDGE_PORT || 8787);
const TOKEN = process.env.BRIDGE_API_TOKEN || '';
const APP_ORIGIN = process.env.APP_ORIGIN || 'https://wifi-tower-finder-ai-pro-max.onrender.com';
const ROUTER_HOST = process.env.STARLINK_ROUTER_HOST || '192.168.1.1';
const ROUTER_PORT = Number(process.env.STARLINK_ROUTER_PORT || 9000);
const DISH_HOST = process.env.STARLINK_DISH_HOST || '192.168.100.1';
const DISH_PORT = Number(process.env.STARLINK_DISH_PORT || 9200);

if (!TOKEN || TOKEN.length < 32) {
  console.error('BRIDGE_API_TOKEN must be set to a random value of at least 32 characters. Run install.ps1.');
  process.exit(1);
}

const router = new WiFiRouter({ host: ROUTER_HOST, port: ROUTER_PORT, timeout: 5000 });
const dish = new Dishy({ host: DISH_HOST, port: DISH_PORT, timeout: 7000 });
let lastReadAt = 0;
let cached = null;

function safeEqual(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}
function jsonSafe(value) {
  return JSON.parse(JSON.stringify(value, (_key, item) => typeof item === 'bigint' ? item.toString() : item));
}
function send(res, status, data, origin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Vary': 'Origin'
  };
  if (origin === APP_ORIGIN) {
    headers['Access-Control-Allow-Origin'] = APP_ORIGIN;
    headers['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
    headers['Access-Control-Allow-Methods'] = 'GET, OPTIONS';
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}
function authorized(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') && safeEqual(header.slice(7), TOKEN);
}
async function attempt(fn) {
  try { return { ok: true, data: jsonSafe(await fn()) }; }
  catch (error) { return { ok: false, error: String(error?.message || error).slice(0, 240) }; }
}
async function collect() {
  const now = Date.now();
  if (cached && now - lastReadAt < 2000) return cached;
  const [routerDiagnostics, dishDiagnostics, dishStatus] = await Promise.all([
    attempt(() => router.fetch_diagnostics()),
    attempt(() => dish.fetch_diagnostics()),
    attempt(() => dish.fetch_status())
  ]);
  cached = {
    ok: routerDiagnostics.ok || dishDiagnostics.ok || dishStatus.ok,
    source: 'Starlink local gRPC API',
    readOnly: true,
    collectedAt: new Date().toISOString(),
    router: { host: ROUTER_HOST, port: ROUTER_PORT, ...routerDiagnostics },
    dish: { host: DISH_HOST, port: DISH_PORT, diagnostics: dishDiagnostics, status: dishStatus }
  };
  lastReadAt = now;
  return cached;
}
const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  if (req.method === 'OPTIONS') {
    if (origin !== APP_ORIGIN) return send(res, 403, { error: 'Origin not allowed' }, '');
    res.writeHead(204, {
      'Access-Control-Allow-Origin': APP_ORIGIN,
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Max-Age': '600',
      'Vary': 'Origin'
    });
    return res.end();
  }
  const url = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'GET' && url.pathname === '/health') {
    return send(res, 200, { status: 'bridge-running', bind: HOST, port: PORT, protected: true }, origin);
  }
  if (origin && origin !== APP_ORIGIN) return send(res, 403, { error: 'Origin not allowed' }, '');
  if (req.method !== 'GET' || url.pathname !== '/api/starlink/diagnostics') {
    return send(res, 404, { error: 'Not found' }, origin);
  }
  if (!authorized(req)) return send(res, 401, { error: 'A valid bridge bearer token is required' }, origin);
  try {
    const result = await collect();
    return send(res, result.ok ? 200 : 502, result, origin);
  } catch (error) {
    return send(res, 502, { error: String(error?.message || error) }, origin);
  }
});
server.listen(PORT, HOST, () => {
  console.log(`Starlink local bridge listening at http://${HOST}:${PORT}`);
  console.log(`Router target: ${ROUTER_HOST}:${ROUTER_PORT}; dish target: ${DISH_HOST}:${DISH_PORT}`);
  console.log('Read-only diagnostics only. Do not expose this port directly to the public internet.');
});
