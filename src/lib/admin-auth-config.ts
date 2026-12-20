// Server configuration validation only; never return these values to public UI/logs.
export type AdminAuthConfig = { url: string; publishableKey: string; administratorId: string };
export function readAdminAuthConfig(env: Record<string, string | undefined>): AdminAuthConfig | null {
  const url = env.SUPABASE_AUTH_URL;
  const publishableKey = env.SUPABASE_AUTH_PUBLISHABLE_KEY;
  const administratorId = env.PALMITAS_ADMIN_USER_ID;
  if (!url || !publishableKey?.startsWith("sb_publishable_") || publishableKey.length > 512 ||
      !administratorId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(administratorId) ||
      /^0{8}-0{4}-0{4}-0{4}-0{12}$/.test(administratorId)) return null;
  const production = "https://tmwrangjwjoyreuevmfq.supabase.co";
  const staging = "https://zxteiygwyzbywxurnmbz.supabase.co";
  if (![production, staging].includes(url)) return null;
  if (env.VERCEL_ENV === "production" && url !== production) return null;
  if (env.VERCEL_ENV === "preview" && url !== staging) return null;
  return { url, publishableKey, administratorId: administratorId.toLowerCase() };
}
export function isInitialAdministrator(user: { id?: string } | null, config: AdminAuthConfig): boolean {
  return typeof user?.id === "string" && user.id.toLowerCase() === config.administratorId;
}
