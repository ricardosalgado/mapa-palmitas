import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedOrigin, checkRelease, DENIAL_CASES } from '../scripts/check-public-release.mjs';

test('release origin allows local and requires explicit exact production approval', () => {
  assert.equal(checkedOrigin('http://localhost:3000'), 'http://localhost:3000');
  assert.throws(() => checkedOrigin('https://mapa-palmitas.vercel.app'));
  assert.equal(checkedOrigin('https://mapa-palmitas.vercel.app', true), 'https://mapa-palmitas.vercel.app');
  for (const url of ['https://example.com', 'https://mapa-palmitas.vercel.app.evil.test', 'https://user:secret@mapa-palmitas.vercel.app', 'https://mapa-palmitas.vercel.app/?secret=x', 'https://mapa-palmitas.vercel.app/path']) {
    assert.throws(() => checkedOrigin(url, true));
  }
});

test('release checks omit credentials and payloads, refuse redirects, cover every denial', async () => {
  const seen = [];
  const result = await checkRelease('http://localhost:3000', async (url, options) => {
    seen.push([url, options]);
    assert.equal(options.body, undefined);
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'manual');
    if (url.endsWith('/api/health')) return Response.json({ ok: true });
    if (url.endsWith('/api/stats')) return Response.json({ resumen: { capas: 14, objetos: 699, fuentes: 25 } });
    return new Response(null, { status: 403 });
  });
  assert.equal(result.denials, DENIAL_CASES.length);
  assert.equal(seen.length, DENIAL_CASES.length + 2);
});

test('unhealthy/redirected health stops before negative requests', async () => {
  for (const status of [302, 503]) {
    let calls = 0;
    await assert.rejects(checkRelease('http://localhost:3000', async () => {
      calls++;
      return new Response(null, { status });
    }));
    assert.equal(calls, 1);
  }
});

test('unexpected permission success fails rather than claiming release safe', async () => {
  await assert.rejects(checkRelease('http://localhost:3000', async url => {
    if (url.endsWith('/api/health')) return Response.json({ ok: true });
    if (url.endsWith('/api/stats')) return Response.json({ resumen: { capas: 1, objetos: 1, fuentes: 1 } });
    return new Response(null, { status: 200 });
  }));
});
