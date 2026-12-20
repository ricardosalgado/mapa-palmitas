import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('draft form has no contact links, persistence or fake send path', () => {
  const panel = readFileSync(new URL('../src/components/community-panel.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(panel, /mailto:|wa\.me|fetch\(|localStorage|sessionStorage/);
  assert.match(panel, /Revisar borrador \(sin enviar\)/);
  assert.match(panel, /No se ha enviado ni guardado/);
  assert.match(panel, /name="name"[^>]*required/);
  assert.match(panel, /name="contribution"[^>]*required/);
  const app = readFileSync(new URL('../src/components/map-app.tsx', import.meta.url), 'utf8');
  assert.match(app, /formatCommunityCoordinates\(coords\)/);
});
