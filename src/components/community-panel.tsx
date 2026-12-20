"use client";

import { useState } from "react";
import { validateCommunityForm, type CommunityDraft } from "@/lib/community-form";

export default function CommunityPanel({ draft, onChange, picking, onPick, onClearCoordinates }: {
  draft: CommunityDraft; onChange: (draft: CommunityDraft) => void;
  picking: boolean; onPick: () => void; onClearCoordinates: () => void;
}) {
  const [errors, setErrors] = useState<Partial<Record<keyof CommunityDraft, string>>>({});
  const [reviewed, setReviewed] = useState(false);
  const inputClass = "mt-1 block min-h-11 w-full rounded-md border border-night-600 bg-night-950 px-3 py-2 text-base text-mist-100";
  function change(key: keyof CommunityDraft, value: string) {
    onChange({ ...draft, [key]: value }); setReviewed(false); setErrors({});
  }
  const error = (key: keyof CommunityDraft) => errors[key] ? <p id={`community-${key}-error`} className="mt-1 text-xs text-coral">{errors[key]}</p> : null;
  return <section aria-label="Participar en Mapa vivo" className="space-y-4 text-sm leading-relaxed text-mist-300">
    <p>Propón un lugar, una corrección o una idea para Palmitas. Ricardo Salgado es el administrador inicial y facilitador.</p>
    <p className="rounded-md border border-amber-signal/40 p-3 text-xs" role="note">Formulario en preparación: puedes completar y revisar un borrador, pero todavía no se envía ni se guarda. Se conserva solo mientras esta página siga abierta.</p>
    <form noValidate onSubmit={event => {
      event.preventDefault();
      const result = validateCommunityForm(draft);
      setErrors(result.ok ? {} : result.errors); setReviewed(result.ok);
      if (!result.ok) {
        const key = Object.keys(result.errors)[0];
        document.getElementById(`community-${key}`)?.focus();
      }
    }} className="space-y-4">
      <p className="text-xs">Solo Nombre y Aporte son obligatorios.</p>
      <label className="block" htmlFor="community-name">Nombre (obligatorio)
        <input id="community-name" name="name" autoComplete="name" required maxLength={120} value={draft.name} onChange={e => change("name", e.target.value)} className={inputClass} aria-invalid={!!errors.name} aria-describedby={errors.name ? "community-name-error" : undefined} />
      </label>{error("name")}
      <label className="block" htmlFor="community-email">Correo (opcional)
        <input id="community-email" name="email" type="email" autoComplete="email" maxLength={254} value={draft.email} onChange={e => change("email", e.target.value)} className={inputClass} aria-invalid={!!errors.email} aria-describedby={errors.email ? "community-email-error" : undefined} />
      </label>{error("email")}
      <label className="block" htmlFor="community-phone">Celular / WhatsApp (opcional)
        <input id="community-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} value={draft.phone} onChange={e => change("phone", e.target.value)} className={inputClass} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "community-phone-error" : undefined} />
      </label>{error("phone")}
      <label className="block" htmlFor="community-contribution">Aporte (obligatorio)
        <textarea id="community-contribution" name="contribution" required maxLength={4000} rows={4} value={draft.contribution} onChange={e => change("contribution", e.target.value)} className={inputClass} aria-invalid={!!errors.contribution} aria-describedby={errors.contribution ? "community-contribution-error" : undefined} />
      </label>{error("contribution")}
      <div>
        <label htmlFor="community-coordinates">Coordenadas (opcional)</label>
        <p id="community-coordinates-hint" className="text-xs">Latitud, longitud en grados decimales. Usa punto decimal y coma para separar. Ejemplo: 6.326500, -75.694200.</p>
        <input id="community-coordinates" name="coordinates" maxLength={100} value={draft.coordinates} onChange={e => change("coordinates", e.target.value)} placeholder="6.326500, -75.694200" className={inputClass} aria-invalid={!!errors.coordinates} aria-describedby={`community-coordinates-hint${errors.coordinates ? " community-coordinates-error" : ""}`} />{error("coordinates")}
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => { setReviewed(false); onPick(); }} aria-pressed={picking} className="min-h-11 rounded border border-teal-signal px-3 py-2 text-teal-signal">{picking ? "Cancelar selección" : "Ubicar punto en el mapa"}</button>
          {draft.coordinates && <button type="button" onClick={() => { setReviewed(false); onClearCoordinates(); }} className="min-h-11 rounded border border-night-600 px-3 py-2">Quitar coordenadas</button>}
        </div>
        <p role="status" className="mt-2 text-xs">{picking ? "Toca el mapa para capturar el punto. Puedes ampliar el mapa plegando este panel." : "El punto es orientativo: la precisión depende del mapa y del lugar que selecciones. No usamos tu ubicación GPS."}</p>
      </div>
      <p className="text-xs">El contacto es opcional y se destinará a seguimiento privado, no a publicarlo en una ficha. Evita incluir datos sensibles de otras personas en el aporte.</p>
      <button type="submit" className="min-h-11 w-full rounded border border-teal-signal px-3 py-2 text-teal-signal">Revisar borrador (sin enviar)</button>
      {reviewed && <p role="status" className="rounded border border-teal-signal/50 p-3">Borrador válido. No se ha enviado ni guardado ningún aporte.</p>}
    </form>
  </section>;
}
