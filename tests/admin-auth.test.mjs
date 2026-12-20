import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readAdminAuthConfig, isInitialAdministrator } from '../src/lib/admin-auth-config.ts';
const id = '11111111-2222-4333-8444-555555555555';
const env = { SUPABASE_AUTH_URL: 'https://tmwrangjwjoyreuevmfq.supabase.co', SUPABASE_AUTH_PUBLISHABLE_KEY: 'sb_publishable_test_fixture', PALMITAS_ADMIN_USER_ID: id, VERCEL_ENV: 'production' };

test('auth disabled until complete explicit config; reject secrets, wrong environment and malformed subject', () => {
  assert.ok(readAdminAuthConfig(env));
  for (const input of [{}, { ...env, SUPABASE_AUTH_URL: 'https://example.org' },
    { ...env, SUPABASE_AUTH_URL: 'https://zxteiygwyzbywxurnmbz.supabase.co' },
    { ...env, SUPABASE_AUTH_PUBLISHABLE_KEY: 'sb_secret_do_not_use' },
    { ...env, PALMITAS_ADMIN_USER_ID: 'someone@example.org' },
    { ...env, PALMITAS_ADMIN_USER_ID: '00000000-0000-0000-0000-000000000000' }]) assert.equal(readAdminAuthConfig(input), null);
});

test('admin membership uses exact provider-verified subject, never email or metadata', () => {
  const config = readAdminAuthConfig(env);
  assert.equal(isInitialAdministrator({ id }, config), true);
  assert.equal(isInitialAdministrator(null, config), false);
  assert.equal(isInitialAdministrator({ id: 'different' }, config), false);
  assert.equal(isInitialAdministrator({ email: 'admin@example.org', user_metadata: { role: 'admin' } }, config), false);
});

test('auth uses provider verification and no signup, raw error logging or elevated DB credentials', () => {
  const files = ['../src/lib/admin-auth.ts', '../src/lib/admin-auth-refresh.ts', '../src/app/administracion/actions.ts', '../src/app/administracion/page.tsx'];
  const code = files.map(p => readFileSync(new URL(p, import.meta.url), 'utf8')).join('\n');
  assert.match(code, /auth\.getUser\(\)/);
  assert.doesNotMatch(code, /\.getSession\(|\.signUp\(|console\.|service_role|DATABASE_URL/);
  const actions = readFileSync(new URL('../src/app/administracion/actions.ts', import.meta.url), 'utf8');
  assert.match(actions, /isInitialAdministrator\(result.user/);
  assert.match(actions, /redirect\("\/administracion"\)/);
});
