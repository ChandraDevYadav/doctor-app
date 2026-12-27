import { randomBytes, scryptSync } from "node:crypto";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getDb, publicUser } from "@/lib/server/db";
import { createSession } from "@/lib/server/auth";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email(), password: z.string().min(12).max(128), setupKey: z.string().min(1), clinicName: z.string().trim().min(2).max(120), consent: z.literal(true) });
export async function POST(request) {
  try {
    const input = schema.safeParse(await readJson(request));
    if (!input.success) return json({ status: "error", message: "Provide a valid name, email, and password of at least 12 characters." }, 400);
    const setupKey = process.env.ADMIN_SETUP_KEY;
    if (!setupKey || input.data.setupKey !== setupKey) return json({ status: "error", message: "Admin setup is not available or the setup key is invalid." }, 403);
    const db = await getDb();
    if (await db.collection("users").countDocuments({ role: "admin" })) return json({ status: "error", message: "An administrator is already set up. Ask an existing administrator to manage access." }, 409);
    const salt = randomBytes(16).toString("hex");
    const clinic = { _id: new ObjectId(), name: input.data.clinicName, timezone: "Asia/Kathmandu", currency: "NPR", active: true, createdAt: new Date(), updatedAt: new Date() };
    const user = { _id: new ObjectId(), clinicId: clinic._id, name: input.data.name, email: input.data.email.toLowerCase(), role: "admin", active: true, consents: { accountProcessing: true, privacyVersion: "v1", grantedAt: new Date() }, passwordSalt: salt, passwordHash: scryptSync(input.data.password, salt, 64).toString("hex"), createdAt: new Date(), updatedAt: new Date() };
    await db.collection("clinics").insertOne(clinic);
    await db.collection("users").insertOne(user);
    await db.collection("consentEvents").insertOne({ userId: user._id, purpose: "account-and-clinic-processing", granted: true, version: "v1", createdAt: new Date() });
    await createSession(user);
    await writeAudit(db, user, "clinic.bootstrapped", "clinic", clinic._id);
    return json({ status: "success", data: { user: publicUser(user) } }, 201);
  } catch (error) { return errorResponse(error); }
}
