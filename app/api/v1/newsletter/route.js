import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, requestAddress } from "@/lib/server/security";
export const runtime = "nodejs";
const schema = z.object({ email: z.string().trim().email().max(254), consent: z.literal(true) });
export async function POST(request) {
  try {
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Enter a valid email and agree to receive clinic updates." }, 400);
    const db = await getDb();
    if (!await consumeRateLimit(db, "newsletter", requestAddress(request), 10, 60 * 60 * 1000)) return json({ status: "error", message: "Too many requests. Please try again later." }, 429);
    const clinic = await db.collection("clinics").findOne({ active: { $ne: false } }, { projection: { _id: 1 } });
    const email = parsed.data.email.toLowerCase();
    await db.collection("newsletters").updateOne({ email }, { $set: { ...(clinic ? { clinicId: clinic._id } : {}), subscribed: true, consentAt: new Date(), source: "website", updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } }, { upsert: true });
    return json({ status: "success", message: "You are subscribed to clinic updates." }, 201);
  } catch (error) { return errorResponse(error); }
}
