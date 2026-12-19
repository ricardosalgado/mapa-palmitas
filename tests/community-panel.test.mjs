import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('community entry is independent of editing and uses explicit external contact links only', () => {
  const panel = readFileSync(new URL('../src/components/community-panel.tsx', import.meta.url), 'utf8');
  assert.match(panel, /https:\/\/wa\.me\/573008711507/);
  assert.match(panel, /mailto:ricardosalgadocadena@gmail\.com/);
  assert.match(panel, /noopener noreferrer/);
  assert.match(panel, /Ricardo Salgado/);
  assert.doesNotMatch(panel, /<form|<input|fetch\(|localStorage|sessionStorage/);
  const app = readFileSync(new URL('../src/components/map-app.tsx', import.meta.url), 'utf8');
  assert.match(app, /panel === "comunidad" && <CommunityPanel \/>/);
  assert.match(app, /setPanel\(informationTab\)/);
});
