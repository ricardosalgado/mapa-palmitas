"use server";

import { redirect } from "next/navigation";
import { adminAuthClient } from "@/lib/admin-auth";
import { isInitialAdministrator } from "@/lib/admin-auth-config";

export type LoginState = { error: string | null };
export async function loginAdministrator(_previous: LoginState, data: FormData): Promise<LoginState> {
  const auth = await adminAuthClient();
  const denied = { error: "No se pudo iniciar sesión. Revisa los datos o inténtalo más tarde." };
  if (!auth) return denied;
  const email = data.get("email"), password = data.get("password");
  if (typeof email !== "string" || typeof password !== "string" || email.length > 254 || !email.trim() || !password || password.length > 1024) return denied;
  try {
    const { data: result, error } = await auth.client.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !isInitialAdministrator(result.user, auth.config)) {
      await auth.client.auth.signOut({ scope: "local" });
      return denied;
    }
  } catch { return denied; }
  redirect("/administracion");
}
export async function logoutAdministrator() {
  const auth = await adminAuthClient();
  if (auth) await auth.client.auth.signOut({ scope: "local" });
  redirect("/administracion");
}
