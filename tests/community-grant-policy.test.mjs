import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateProposalGrant } from '../src/lib/community-grant-policy.ts';

const grant = { status: 'active', revokedAt: null, startsAtMs: 100, expiresAtMs: 200,
  maxUses: 1, usedUses: 0, kinds: ['correction'], layerIds: [7] };
const request = { kind: 'correction', layerId: 7 };
const allowed = (row, req = request, now = 150) => evaluateProposalGrant(row, req, now).allowed;

test('only an active, scoped and unexhausted proposal grant passes the pure check', () => {
  assert.equal(allowed(grant), true);
  assert.equal(allowed({ ...grant, maxUses: 5, usedUses: 4 }), true);
  assert.equal(allowed({ ...grant, maxUses: 5, usedUses: 5 }), false);
  assert.equal(grant.usedUses, 0); // Not a usage-consumption operation.
});

test('revoked, missing or unknown lifecycle state is denied', () => {
  for (const row of [null, [], {}, { ...grant, status: 'revoked' }, { ...grant, status: 'pending' },
    { ...grant, revokedAt: 130 }, { ...grant, revokedAt: undefined }]) assert.equal(allowed(row), false);
});

test('time boundaries deny not-yet-valid, expired, and malformed windows', () => {
  assert.equal(allowed(grant, request, 100), true);
  for (const now of [99, 200, 201, NaN, Infinity]) assert.equal(allowed(grant, request, now), false);
  for (const expiresAtMs of [100, 99, Infinity, '200', null]) assert.equal(allowed({ ...grant, expiresAtMs }), false);
});

test('wrong scope or attempted moderation/publication is always denied', () => {
  for (const req of [{ kind: 'place', layerId: 7 }, { kind: 'correction', layerId: 8 },
    { kind: 'publish', layerId: 7 }, { kind: 'moderate', layerId: 7 }, { kind: 'correction', layerId: '7' }]) {
    assert.equal(allowed(grant, req), false);
  }
  for (const row of [{ ...grant, kinds: ['publish', 'correction'] }, { ...grant, layerIds: [] },
    { ...grant, layerIds: ['7'] }, { ...grant, layerIds: ['*'] }]) assert.equal(allowed(row), false);
});

test('invalid and exhausted quotas fail closed', () => {
  for (const maxUses of [0, -1, 1.5, Infinity, '1', Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(allowed({ ...grant, maxUses }), false);
  }
  for (const usedUses of [-1, 1, 1.5, Infinity, '0', undefined]) {
    assert.equal(allowed({ ...grant, usedUses }), false);
  }
});
