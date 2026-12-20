import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { readAdminAuthConfig } from "@/lib/admin-auth-config";

export async function refreshAdministratorSession(request: NextRequest) {
  const config = readAdminAuthConfig(process.env);
  if (!config) return NextResponse.next();
  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.publishableKey, {
    cookieOptions: { path: "/administracion", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: values => {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of values) response.cookies.set(name, value, options);
      },
    },
  });
  try { await client.auth.getUser(); } catch { /* page re-verifies; never expose provider errors */ }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
