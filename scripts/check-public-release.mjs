// Explicit, payload-free smoke check. Never follows redirects or logs response bodies.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export const DENIAL_CASES = [
  ['POST', '/api/features'], ['PATCH', '/api/features/1'], ['DELETE', '/api/features/1'],
  ['POST', '/api/layers'], ['POST', '/api/sources'], ['POST', '/api/import'],
  ['POST', '/api/admin/sync'], ['GET', '/api/contributions'], ['HEAD', '/api/contributions'],
  ['POST', '/api/contributions'], ['PATCH', '/api/contributions/1'],
  ['DELETE', '/api/contributions/1'], ['GET', '/api/future-route'],
  ['OPTIONS', '/api/features'], ['POST', '/api/features?override=1'],
];

export function checkedOrigin(raw, productionApproved = false) {
  const url = new URL(raw);
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('Supply an origin only, without credentials, path, query or fragment.');
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (local && ['http:', 'https:'].includes(url.protocol)) return url.origin;
  if (url.origin === 'https://mapa-palmitas.vercel.app' && productionApproved) return url.origin;
  throw new Error('Only local servers or the explicitly confirmed public Production domain are allowed.');
}

export async function checkRelease(origin, request = fetch) {
  async function get(path, method = 'GET') {
    const response = await request(origin + path, {
      method, redirect: 'manual', credentials: 'omit', cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
    return response;
  }
  // Gate negative checks behind successful public DB reads. No writes if unhealthy.
  const health = await get('/api/health');
  assert.equal(health.status, 200, 'Health must return 200 without redirect');
  assert.equal((await health.json()).ok, true, 'Health must be OK');
  const stats = await get('/api/stats');
  assert.equal(stats.status, 200, 'Stats must return 200');
  const summary = (await stats.json()).resumen;
  for (const key of ['capas', 'objetos', 'fuentes']) {
    assert.ok(Number.isInteger(summary?.[key]) && summary[key] > 0, `Missing inventory: ${key}`);
  }
  for (const [method, path] of DENIAL_CASES) {
    const response = await get(path, method);
    assert.equal(response.status, 403, `${method} ${path} must return 403, without redirect`);
    // Body is deliberately neither read nor logged.
    await response.body?.cancel();
  }
  return { health: true, inventory: { capas: summary.capas, objetos: summary.objetos, fuentes: summary.fuentes }, denials: DENIAL_CASES.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2);
    assert.ok(args.length >= 1 && args.length <= 2 &&
      (args.length === 1 || args[1] === '--confirm-production-denial-checks'), 'Invalid arguments');
    const origin = checkedOrigin(args[0], args[1] === '--confirm-production-denial-checks');
    console.log(JSON.stringify(await checkRelease(origin)));
  } catch {
    console.error('Release check failed. Check public health/status privately; no response bodies or credentials logged.');
    process.exitCode = 1;
  }
}
