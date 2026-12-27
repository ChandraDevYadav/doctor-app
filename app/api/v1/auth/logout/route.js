import { clearSession } from "@/lib/server/auth";
import { json } from "@/lib/server/http";
export async function POST() { clearSession(); return json({ status: "success" }); }
