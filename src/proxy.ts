import { NextResponse, type NextRequest } from "next/server";
import { isPublicApiRead } from "@/lib/access-policy";

export function proxy(request: NextRequest) {
  if (!isPublicApiRead(request.method, request.nextUrl.pathname)) {
    return NextResponse.json(
      { error: "Ruta no disponible en el visor público de consulta." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
