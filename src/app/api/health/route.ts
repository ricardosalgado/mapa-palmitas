import { classifyDatabaseFailure } from "@/lib/db-diagnostics";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return Response.json({ ok: false, reason: "configuration" }, { status: 503, headers });
  }
  try {
    // Import inside try so malformed configuration is caught without exposing it.
    const { pool } = await import("@/db");
    await pool.query("select 1");
    return Response.json({ ok: true }, { headers });
  } catch (error) {
    return Response.json({ ok: false, reason: classifyDatabaseFailure(error) }, { status: 503, headers });
  }
}
