import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCommunityRequest } from '../src/lib/community-request.ts';
const proposal = { kind: 'place', place: ' Escuela ', message: 'Propongo revisar este lugar.' };

test('community intake normalizes known fields without permitting publication', () => {
  const result = validateCommunityRequest(proposal);
  assert.equal(result.ok, true);
  assert.equal(result.value.place, 'Escuela');
  assert.equal('status' in result.value, false);
});

test('corrections require a valid target, other requests cannot overwrite one', () => {
  assert.equal(validateCommunityRequest({ ...proposal, kind: 'correction', featureId: 1 }).ok, true);
  for (const featureId of [undefined, 0, -1, '1', 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(validateCommunityRequest({ ...proposal, kind: 'correction', featureId }).ok, false);
  }
  assert.equal(validateCommunityRequest({ ...proposal, featureId: 1 }).ok, false);
});

test('invalid, oversized, control and unknown fields fail without echoing input', () => {
  for (const input of [null, [], {}, { ...proposal, message: 'corto' },
    { ...proposal, message: 'a'.repeat(2001) }, { ...proposal, place: '\u0000' },
    { ...proposal, kind: 'publish' }, { ...proposal, status: 'approved' },
    { ...proposal, privateContact: 'not accepted by this contract' }]) {
    assert.deepEqual(validateCommunityRequest(input), { ok: false, reason: 'invalid_request' });
  }
});
