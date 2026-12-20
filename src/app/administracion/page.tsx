import Link from "next/link";
import { adminAuthClient } from "@/lib/admin-auth";
import { isInitialAdministrator } from "@/lib/admin-auth-config";
import { logoutAdministrator } from "./actions";
import LoginForm from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administración · Mapa Palmitas", robots: { index: false, follow: false } };

export default async function AdministrationPage() {
  const auth = await adminAuthClient();
  let administrator = false;
  if (auth) {
    try {
      // Provider-verified user; never getSession(), email matching or client metadata.
      const { data, error } = await auth.client.auth.getUser();
      administrator = !error && isInitialAdministrator(data.user, auth.config);
    } catch { /* fail closed, no provider error details shown */ }
  }
  return <main className="min-h-dvh bg-night-950 px-5 py-10 text-mist-200">
    <div className="mx-auto max-w-lg">
      <Link href="/" className="inline-block min-h-11 text-teal-signal underline">← Volver al mapa</Link>
      <h1 className="mt-4 text-2xl font-semibold">Administración</h1>
      {!auth ? <p role="status" className="mt-5 rounded border border-amber-signal/40 p-4">Acceso aún sin configurar. La consulta pública sigue disponible. No se reciben aportes ni se habilita edición desde esta pantalla.</p>
        : administrator ? <>
          <p role="status" className="mt-5 rounded border border-teal-signal/40 p-4">Sesión del administrador verificada.</p>
          <p className="mt-4">Esta primera etapa solo verifica tu acceso. La bandeja de propuestas y la publicación moderada todavía no están habilitadas.</p>
          <form action={logoutAdministrator} className="mt-6"><button className="min-h-11 rounded border border-night-600 px-4 py-2">Cerrar sesión</button></form>
        </> : <><p className="mt-4">Acceso exclusivo del administrador inicial. No hay registro público.</p><LoginForm /></>}
    </div>
  </main>;
}
