import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_COMMUNITY_DRAFT, validateCommunityForm, parseCommunityCoordinates, formatCommunityCoordinates } from '../src/lib/community-form.ts';
const base = { ...EMPTY_COMMUNITY_DRAFT, name: ' Ricardo ', contribution: 'Una idea' };
test('only name and contribution required; optional fields omitted or blank accepted', () => {
  for (const draft of [base, { name: 'Ana', contribution: 'A' }, { ...base, email: ' ', phone: ' ', coordinates: ' ' }]) {
    const result = validateCommunityForm(draft);
    assert.equal(result.ok, true); assert.equal(result.value.email, null); assert.equal(result.value.phone, null); assert.equal(result.value.point, null);
  }
  for (const key of ['name', 'contribution']) assert.equal(validateCommunityForm({ ...base, [key]: ' ' }).ok, false);
});
test('coordinates are input as latitude/longitude, output GeoJSON longitude/latitude', () => {
  assert.deepEqual(parseCommunityCoordinates('6.326500, -75.694200'), { ok: true, point: [-75.6942, 6.3265] });
  assert.equal(formatCommunityCoordinates([-75.6942, 6.3265]), '6.326500, -75.694200');
  assert.deepEqual(parseCommunityCoordinates(''), { ok: true, point: null });
  for (const text of ['91, 0', '0, -181', '6,3, -75,6', '6 -75', 'NaN, 0', 'Infinity, 0', '6,', '<script>']) assert.equal(parseCommunityCoordinates(text).ok, false);
});
test('malformed optional fields and privilege/unknown fields rejected', () => {
  for (const draft of [null, [], { ...base, email: 'invalid' }, { ...base, name: 'a'.repeat(121) }, { ...base, contribution: '\u0000' }, { ...base, status: 'approved' }, { ...base, coordinates: 'bad' }, { ...base, email: null }]) assert.equal(validateCommunityForm(draft).ok, false);
  assert.equal(validateCommunityForm({ ...base, email: 'ana@example.org', phone: '+57 300 000 0000' }).ok, true);
});
