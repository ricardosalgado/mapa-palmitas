import { NextResponse, type NextRequest } from "next/server";
import { refreshAdministratorSession } from "@/lib/admin-auth-refresh";
import { isPublicApiRead } from "@/lib/access-policy";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/administracion" || request.nextUrl.pathname.startsWith("/administracion/")) {
    return refreshAdministratorSession(request);
  }
  if (!isPublicApiRead(request.method, request.nextUrl.pathname)) {
    return NextResponse.json(
      { error: "Ruta no disponible en el visor público de consulta." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.next();
}

export const config = { matcher: ["/api/:path*", "/administracion/:path*"] };
