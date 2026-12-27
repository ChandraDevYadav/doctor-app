import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, createNotification, requestAddress } from "@/lib/server/security";
export const runtime = "nodejs";
const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254), department: z.string().trim().max(100).optional(), message: z.string().trim().min(10).max(5000), website: z.string().max(0).optional() });
export async function POST(request) {
  try {
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Check your name, email, and message, then try again." }, 400);
    const db = await getDb();
    if (!await consumeRateLimit(db, "contact", requestAddress(request), 5, 60 * 60 * 1000)) return json({ status: "error", message: "Too many messages. Please try again later." }, 429);
    const { name, email, department, message } = parsed.data;
    const clinic = await db.collection("clinics").findOne({ active: { $ne: false } }, { projection: { _id: 1 } });
    const result = await db.collection("contactMessages").insertOne({ ...(clinic ? { clinicId: clinic._id } : {}), name, email: email.toLowerCase(), department: department || "", message, status: "new", createdAt: new Date() });
    const admin = clinic ? await db.collection("users").findOne({ clinicId: clinic._id, role: "admin", active: { $ne: false } }, { projection: { _id: 1 } }) : null;
    if (admin) await Promise.allSettled([createNotification(db, admin._id, "contact", "New clinic message", `A visitor sent a message about ${department || "the clinic"}.`, result.insertedId)]);
    return json({ status: "success", message: "Your message has been sent to the clinic." }, 201);
  } catch (error) { return errorResponse(error); }
}
