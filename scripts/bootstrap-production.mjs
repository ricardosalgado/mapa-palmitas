// Owner-local operation; never run with secrets pasted into a chat or CLI arguments.
// Node 22: node --experimental-strip-types scripts/bootstrap-production.mjs export|check|apply
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from 'node:crypto';
import { readFile, writeFile, realpath } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Client } from 'pg';
import { config } from 'dotenv';
import { databaseConnectionOptions } from '../src/lib/db-connection.ts';

export const SOURCE_REF = 'zxteiygwyzbywxurnmbz';
export const TARGET_REF = 'tmwrangjwjoyreuevmfq';
export const TABLES = ['layers', 'features', 'sources', 'taxonomy_terms', 'feature_taxonomies'];
const EMPTY_TABLES = [...TABLES, 'contributions', 'activities', 'import_batches'];
const digest = payloads => createHash('sha256').update(payloads.join('\n')).digest('hex');

export function assertProject(urlString, ref) {
  const url = new URL(urlString);
  if (!['postgresql:', 'postgres:'].includes(url.protocol)) throw new Error('Invalid database protocol');
  const direct = url.hostname === `db.${ref}.supabase.co`;
  const pooler = url.hostname.endsWith('.pooler.supabase.com') && decodeURIComponent(url.username).endsWith(`.${ref}`);
  if (!direct && !pooler) throw new Error('Database does not match the expected project');
}

function keyFor(passphrase, salt) {
  if (!passphrase || passphrase.length < 20) throw new Error('Use a private snapshot passphrase of at least 20 characters');
  return scryptSync(passphrase, salt, 32);
}
export function seal(snapshot, passphrase) {
  const salt = randomBytes(16), iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFor(passphrase, salt), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(snapshot)), cipher.final()]);
  return JSON.stringify({ version: 1, salt: salt.toString('hex'), iv: iv.toString('hex'), tag: cipher.getAuthTag().toString('hex'), encrypted: encrypted.toString('base64') });
}
export function unseal(text, passphrase) {
  const envelope = JSON.parse(text);
  if (envelope.version !== 1) throw new Error('Unsupported snapshot format');
  const decipher = createDecipheriv('aes-256-gcm', keyFor(passphrase, Buffer.from(envelope.salt, 'hex')), Buffer.from(envelope.iv, 'hex'));
  decipher.setAuthTag(Buffer.from(envelope.tag, 'hex'));
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(envelope.encrypted, 'base64')), decipher.final()]).toString('utf8'));
}

export function validateSnapshot(snapshot) {
  if (snapshot.version !== 1 || snapshot.sourceRef !== SOURCE_REF) throw new Error('Unexpected snapshot source/format');
  if (JSON.stringify(Object.keys(snapshot.tables)) !== JSON.stringify(TABLES)) throw new Error('Unexpected snapshot tables');
  for (const table of TABLES) {
    const entry = snapshot.tables[table];
    if (!Array.isArray(entry.payloads) || entry.payloads.length !== entry.count || entry.sha256 !== digest(entry.payloads)) throw new Error('Snapshot integrity check failed');
    if (!entry.payloads.every(payload => typeof payload === 'string' && Number.isSafeInteger(JSON.parse(payload).id))) throw new Error('Invalid row identity');
  }
}
async function payloadsOf(client, table) {
  return (await client.query(`SELECT row_to_json(t)::text AS payload FROM public.${table} t ORDER BY id`)).rows.map(row => row.payload);
}
export async function exportSnapshot(source) {
  await source.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
  try {
    await source.query("SET LOCAL TIME ZONE 'UTC'");
    const snapshot = { version: 1, sourceRef: SOURCE_REF, createdAt: new Date().toISOString(), tables: {} };
    for (const table of TABLES) {
      const payloads = await payloadsOf(source, table);
      snapshot.tables[table] = { count: payloads.length, sha256: digest(payloads), payloads };
    }
    if (!snapshot.tables.layers.count || !snapshot.tables.features.count) throw new Error('Refusing an empty inventory snapshot');
    await source.query('COMMIT');
    return snapshot;
  } catch (error) { await source.query('ROLLBACK'); throw error; }
}
export async function restoreSnapshot(target, snapshot, apply = false) {
  validateSnapshot(snapshot);
  await target.query('BEGIN');
  try {
    await target.query("SET LOCAL lock_timeout = '5s'");
    await target.query("SET LOCAL TIME ZONE 'UTC'");
    await target.query(`LOCK TABLE ${EMPTY_TABLES.map(t => `public.${t}`).join(', ')} IN ACCESS EXCLUSIVE MODE`);
    for (const table of EMPTY_TABLES) {
      if (Number((await target.query(`SELECT count(*) AS n FROM public.${table}`)).rows[0].n)) throw new Error('Target is not empty; no replacement or deletion is allowed');
    }
    for (const table of TABLES) {
      const payloads = snapshot.tables[table].payloads;
      for (let start = 0; start < payloads.length; start += 100) {
        // Keep JSON text intact: no JS conversion/rounding of coordinates/numeric IDs.
        const json = `[${payloads.slice(start, start + 100).join(',')}]`;
        await target.query(`INSERT INTO public.${table} SELECT * FROM json_populate_recordset(NULL::public.${table}, $1::json)`, [json]);
      }
      if (digest(await payloadsOf(target, table)) !== snapshot.tables[table].sha256) throw new Error('Target row verification failed');
    }
    // setval is not transactional: only do it after every data check, in apply mode.
    if (apply) for (const table of TABLES) {
      await target.query(`SELECT setval(pg_get_serial_sequence('public.${table}', 'id'), COALESCE((SELECT max(id) FROM public.${table}), 1), EXISTS(SELECT 1 FROM public.${table}))`);
    }
    await target.query(apply ? 'COMMIT' : 'ROLLBACK');
  } catch (error) { await target.query('ROLLBACK'); throw error; }
}

async function main() {
  config({ path: '.env.bootstrap.local', quiet: true });
  const command = process.argv[2];
  if (!['export', 'check', 'apply'].includes(command)) throw new Error('Choose export, check (rollback) or apply');
  const file = process.env.SNAPSHOT_FILE;
  const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  if (!file || !isAbsolute(file)) throw new Error('Use an absolute snapshot path');
  const parent = await realpath(dirname(file));
  const location = relative(repo, parent);
  if (location !== '..' && !location.startsWith(`..${sep}`)) throw new Error('Snapshot parent must be outside the repository');
  const passphrase = process.env.SNAPSHOT_PASSPHRASE;
  let client;
  try {
    if (command === 'export') {
      assertProject(process.env.SOURCE_DATABASE_URL, SOURCE_REF);
      client = new Client({ ...databaseConnectionOptions(process.env.SOURCE_DATABASE_URL, process.env.SOURCE_DATABASE_CA_CERT), connectionTimeoutMillis: 10000, statement_timeout: 30000 });
      await client.connect();
      const snapshot = await exportSnapshot(client);
      await writeFile(file, seal(snapshot, passphrase), { flag: 'wx', mode: 0o600 });
      console.log('Encrypted snapshot created (exclusive file, mode 0600). Counts:', Object.fromEntries(TABLES.map(t => [t, snapshot.tables[t].count])));
    } else {
      const snapshot = unseal(await readFile(file, 'utf8'), passphrase);
      validateSnapshot(snapshot);
      assertProject(process.env.TARGET_DATABASE_URL, TARGET_REF);
      client = new Client({ ...databaseConnectionOptions(process.env.TARGET_DATABASE_URL, process.env.TARGET_DATABASE_CA_CERT), connectionTimeoutMillis: 10000, statement_timeout: 30000 });
      await client.connect();
      await restoreSnapshot(client, snapshot, command === 'apply');
      console.log(command === 'apply' ? 'Verified inventory committed to production.' : 'Verification passed; all inserts rolled back (no sequence changes).');
    }
  } finally { if (client) await client.end(); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(() => {
    // Driver errors can contain credentials/row values. Never echo them here.
    console.error('Operation did not report success. Check private configuration, TLS and database state before retrying. Raw driver/row errors are suppressed.');
    process.exitCode = 1;
  });
}
