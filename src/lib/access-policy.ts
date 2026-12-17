// One application, public reading only. No environment switch or shared password
// can enable editing. Future grants must be scoped, expiring and revocable.
export const EDITING_ENABLED = false;

export function isPublicApiRead(method: string, pathname: string): boolean {
  if (method !== "GET" && method !== "HEAD") return false;
  return /^\/api\/(health|layers|features(?:\/\d+)?|stats|sources|research)\/?$/.test(pathname);
}

export function denyEditing(): Response | null {
  return Response.json(
    { error: "El mapa está en modo consulta. La edición requiere habilitación del administrador." },
    { status: 403, headers: { "Cache-Control": "no-store" } },
  );
}
