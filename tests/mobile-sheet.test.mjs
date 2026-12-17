import test from 'node:test';
import assert from 'node:assert/strict';
import { sheetSizeAfterDrag, SHEET_HEIGHTS } from '../src/lib/mobile-sheet.ts';
test('sheet snaps one level and never overflows its bounds', () => {
  assert.equal(sheetSizeAfterDrag('partial', -70), 'expanded');
  assert.equal(sheetSizeAfterDrag('expanded', 80), 'partial');
  assert.equal(sheetSizeAfterDrag('partial', 50), 'collapsed');
  assert.equal(sheetSizeAfterDrag('collapsed', 500), 'collapsed');
  assert.equal(sheetSizeAfterDrag('expanded', -500), 'expanded');
  for (const delta of [0, -35, 35]) assert.equal(sheetSizeAfterDrag('partial', delta), 'partial');
  assert.deepEqual(SHEET_HEIGHTS, { collapsed: '76px', partial: '46%', expanded: '80%' });
});
