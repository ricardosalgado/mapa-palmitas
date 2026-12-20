"use client";
import { useActionState } from "react";
import { loginAdministrator } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(loginAdministrator, { error: null });
  const input = "mt-1 block w-full rounded border border-night-600 bg-night-950 p-3 text-base text-mist-100";
  return <form action={action} className="mt-6 space-y-4">
    <label className="block">Correo del administrador<input name="email" type="email" required maxLength={254} autoComplete="username" className={input} /></label>
    <label className="block">Contraseña<input name="password" type="password" required maxLength={1024} autoComplete="current-password" className={input} /></label>
    <button disabled={pending} className="min-h-11 w-full rounded border border-teal-signal p-3 text-teal-signal disabled:opacity-50">{pending ? "Verificando…" : "Iniciar sesión"}</button>
    {state.error && <p role="alert" className="text-sm text-coral">{state.error}</p>}
  </form>;
}
