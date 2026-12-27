import { getDb } from "@/lib/server/db";
import { json } from "@/lib/server/http";

export const runtime = "nodejs";
export async function GET() {
  try { await getDb(); return json({ status: "success", data: { app: "ok", database: "connected" } }); }
  catch (error) { return json({ status: "error", data: { app: "ok", database: "unavailable", message: error.message } }, 503); }
}
