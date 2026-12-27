import { createHash, randomBytes, scryptSync } from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, requestAddress } from "@/lib/server/security";
export const runtime = "nodejs";
const schema = z.object({ token: z.string().min(40).max(100), newPassword: z.string().min(12).max(128) });
export async function POST(request) {
  try {
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Use the reset link and choose a password with at least 12 characters." }, 400);
    const db = await getDb();
    if (!await consumeRateLimit(db, "password-reset-submit", requestAddress(request), 10, 60 * 60 * 1000)) return json({ status: "error", message: "Please wait before trying again." }, 429);
    const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
    const reset = await db.collection("passwordResets").findOneAndDelete({ tokenHash, expiresAt: { $gt: new Date() } });
    if (!reset) return json({ status: "error", message: "This reset link is invalid or expired. Request a new one." }, 400);
    const salt = randomBytes(16).toString("hex");
    const changed = await db.collection("users").updateOne({ _id: reset.userId, active: { $ne: false } }, { $set: { passwordSalt: salt, passwordHash: scryptSync(parsed.data.newPassword, salt, 64).toString("hex"), updatedAt: new Date() }, $inc: { sessionVersion: 1 } });
    if (!changed.matchedCount) return json({ status: "error", message: "The account for this reset link is no longer available." }, 400);
    await db.collection("passwordResets").deleteMany({ userId: reset.userId });
    return json({ status: "success", message: "Password changed. Sign in with the new password." });
  } catch (error) { return errorResponse(error); }
}
