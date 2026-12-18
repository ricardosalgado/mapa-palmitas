import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { assertProject, SOURCE_REF, TARGET_REF, TABLES, seal, unseal, exportSnapshot, restoreSnapshot } from '../scripts/bootstrap-production.mjs';
const passphrase = 'synthetic-test-passphrase-only';
const hash = rows => createHash('sha256').update(rows.join('\n')).digest('hex');
function snapshot() {
  return { version: 1, sourceRef: SOURCE_REF, tables: Object.fromEntries(TABLES.map(table => {
    const payloads = [JSON.stringify({ id: 1, nombre: table })];
    return [table, { count: 1, sha256: hash(payloads), payloads }];
  })) };
}
function fakeClient(nonempty = false, badDigest = false) {
  const queries = [];
  const s = snapshot();
  return { queries, async query(sql, params) {
    queries.push(sql);
    if (sql.startsWith('SELECT count')) return { rows: [{ n: nonempty ? '1' : '0' }] };
    if (sql.startsWith('SELECT row_to_json')) {
      const table = TABLES.find(t => sql.includes(`public.${t} t `));
      return { rows: s.tables[table].payloads.map(payload => ({ payload: badDigest ? '{}' : payload })) };
    }
    if (sql.startsWith('INSERT')) assert.ok(params[0].startsWith('[{'));
    return { rows: [] };
  } };
}
test('bootstrap rejects wrong project URLs, accepts exact direct and pooler refs', () => {
  assertProject(`postgresql://postgres@db.${TARGET_REF}.supabase.co/postgres`, TARGET_REF);
  assertProject(`postgresql://postgres.${TARGET_REF}@aws-1-us-west-2.pooler.supabase.com:6543/postgres`, TARGET_REF);
  assert.throws(() => assertProject(`postgresql://postgres@db.${SOURCE_REF}.supabase.co/postgres`, TARGET_REF));
  assert.throws(() => assertProject('postgresql://postgres@localhost/postgres', TARGET_REF));
  assert.throws(() => assertProject(`postgresql://postgres@db.${TARGET_REF}.supabase.co.evil.example/postgres`, TARGET_REF));
});
test('snapshot is encrypted/authenticated and tampering/wrong passphrases fail', () => {
  const s = snapshot(), encrypted = seal(s, passphrase);
  assert.ok(!encrypted.includes('nombre'));
  assert.deepEqual(unseal(encrypted, passphrase), s);
  assert.throws(() => unseal(encrypted, 'wrong-passphrase-long-enough'));
  const tampered = JSON.parse(encrypted); tampered.tag = '00'.repeat(16);
  assert.throws(() => unseal(JSON.stringify(tampered), passphrase));
  assert.throws(() => seal(s, 'short'));
});
test('export is repeatable/read-only and includes only five inventory tables', async () => {
  const c = fakeClient(); const s = await exportSnapshot(c);
  assert.match(c.queries[0], /REPEATABLE READ READ ONLY/);
  assert.deepEqual(Object.keys(s.tables), TABLES);
  assert.equal(c.queries.at(-1), 'COMMIT');
  assert.ok(!c.queries.some(sql => /INSERT|UPDATE|DELETE|contributions/.test(sql)));
});
test('check rehearses rows and rolls back without sequence writes', async () => {
  const c = fakeClient(); await restoreSnapshot(c, snapshot());
  assert.equal(c.queries.filter(sql => sql.startsWith('INSERT')).length, 5);
  assert.equal(c.queries.at(-1), 'ROLLBACK');
  assert.ok(!c.queries.some(sql => sql.includes('setval')));
});
test('apply verifies rows before advancing sequences and committing', async () => {
  const c = fakeClient(); await restoreSnapshot(c, snapshot(), true);
  assert.equal(c.queries.at(-1), 'COMMIT');
  assert.equal(c.queries.filter(sql => sql.includes('setval')).length, 5);
});
test('nonempty targets and changed payloads roll back; corrupt snapshots never begin', async () => {
  const occupied = fakeClient(true);
  await assert.rejects(restoreSnapshot(occupied, snapshot(), true));
  assert.ok(!occupied.queries.some(sql => sql.startsWith('INSERT')));
  assert.equal(occupied.queries.at(-1), 'ROLLBACK');
  const mismatch = fakeClient(false, true);
  await assert.rejects(restoreSnapshot(mismatch, snapshot(), true));
  assert.equal(mismatch.queries.at(-1), 'ROLLBACK');
  assert.ok(!mismatch.queries.some(sql => sql.includes('setval')));
  const corrupt = snapshot(); corrupt.tables.features.sha256 = 'bad';
  const c = fakeClient(); await assert.rejects(restoreSnapshot(c, corrupt));
  assert.equal(c.queries.length, 0);
});
