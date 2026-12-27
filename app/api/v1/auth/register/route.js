import { randomBytes, scryptSync } from "node:crypto";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getDb, publicUser } from "@/lib/server/db";
import { createSession } from "@/lib/server/auth";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, requestAddress, writeAudit } from "@/lib/server/security";

export const runtime = "nodejs";
const schema = z.object({ name: z.string().trim().min(2).max(100), username: z.string().trim().min(2).max(40).optional(), email: z.string().trim().email().max(254), password: z.string().min(12).max(128), phone: z.string().trim().max(30).optional(), profileImage: z.string().max(700_000).optional(), consent: z.literal(true) });

export async function POST(request) {
  try {
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Enter a valid name and email, and a password with at least 12 characters." }, 400);
    const input = parsed.data;
    const db = await getDb();
    if (!await consumeRateLimit(db, "register", requestAddress(request), 8, 60 * 60 * 1000)) return json({ status: "error", message: "Too many account attempts. Please try again later." }, 429);
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
    const salt = randomBytes(16).toString("hex");
    const user = { _id: new ObjectId(), name: input.name, username: input.username || input.email.split("@")[0], email: input.email.toLowerCase(), phone: input.phone || "", role: "patient", active: true, ...(input.profileImage ? { profileImage: input.profileImage } : {}), consents: { accountProcessing: true, privacyVersion: "v1", grantedAt: new Date() }, passwordSalt: salt, passwordHash: scryptSync(input.password, salt, 64).toString("hex"), createdAt: new Date(), updatedAt: new Date() };
    await db.collection("users").insertOne(user);
    await db.collection("consentEvents").insertOne({ userId: user._id, purpose: "account-and-appointment-processing", granted: true, version: "v1", createdAt: new Date() });
    await createSession(user);
    await writeAudit(db, user, "account.registered", "user", user._id);
    return json({ status: "success", data: { user: publicUser(user) } }, 201);
  } catch (error) { return errorResponse(error); }
}
