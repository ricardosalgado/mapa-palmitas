import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { readAdminAuthConfig } from "@/lib/admin-auth-config";

export async function adminAuthClient() {
  const config = readAdminAuthConfig(process.env);
  if (!config) return null;
  const store = await cookies();
  const client = createServerClient(config.url, config.publishableKey, {
    cookieOptions: { path: "/administracion", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: values => {
        // Server Components cannot set cookies. Proxy refreshes them on admin requests;
        // login/logout Server Actions can write cookies directly.
        try { for (const { name, value, options } of values) store.set(name, value, options); } catch { /* read-only render */ }
      },
    },
  });
  return { client, config };
}
