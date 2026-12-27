import { randomBytes, scryptSync } from "node:crypto";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { createSession } from "@/lib/server/auth";
import { getDb, publicUser } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, requestAddress, writeAudit } from "@/lib/server/security";

export const runtime = "nodejs";
const schema = z.object({
  name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128), phone: z.string().trim().max(30).optional(),
  specialization: z.string().trim().min(2).max(100), experience: z.coerce.number().int().min(0).max(80),
  fees: z.coerce.number().min(0).max(1000000), consent: z.literal(true),
});

export async function POST(request) {
  try {
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Check your details, consent, and password (at least 12 characters)." }, 400);
    const data = parsed.data;
    const db = await getDb();
    if (!await consumeRateLimit(db, "doctor-register", requestAddress(request), 5, 60 * 60 * 1000)) return json({ status: "error", message: "Too many registration attempts. Please try later." }, 429);
    const now = new Date(); const userId = new ObjectId(); const salt = randomBytes(16).toString("hex");
    const user = { _id: userId, name: data.name, email: data.email.toLowerCase(), phone: data.phone || "", role: "doctor", active: true, consents: { accountProcessing: true, privacyVersion: "v1", grantedAt: now }, passwordSalt: salt, passwordHash: scryptSync(data.password, salt, 64).toString("hex"), createdAt: now, updatedAt: now };
    const profile = { _id: new ObjectId(), userId, specialization: data.specialization, experience: data.experience, fees: data.fees, isApproved: "pending", active: true, availability: [], createdAt: now, updatedAt: now };
    await db.collection("users").insertOne(user);
    try {
      await db.collection("doctorProfiles").insertOne(profile);
      await db.collection("consentEvents").insertOne({ userId, purpose: "doctor-account-processing", granted: true, version: "v1", createdAt: now });
      await createSession(user);
    } catch (error) {
      await Promise.allSettled([db.collection("doctorProfiles").deleteOne({ _id: profile._id }), db.collection("consentEvents").deleteMany({ userId }), db.collection("users").deleteOne({ _id: userId })]);
      throw error;
    }
    await writeAudit(db, user, "doctor.registration.requested", "doctorProfile", profile._id);
    return json({ status: "success", data: { user: publicUser(user), doctorProfile: { ...profile, _id: String(profile._id), userId: String(userId) } } }, 201);
  } catch (error) { return errorResponse(error); }
}
