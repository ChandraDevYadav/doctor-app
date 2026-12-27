import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { currentUser, createSession } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
const schema = z.object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(12).max(128) });
export async function POST(request) {
  try {
    const user = await currentUser();
    if (!user) return json({ status: "error", message: "Sign in again to change your password." }, 401);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Use a new password with at least 12 characters." }, 400);
    const candidate = scryptSync(parsed.data.currentPassword, user.passwordSalt, 64);
    const expected = Buffer.from(user.passwordHash, "hex");
    if (expected.length !== candidate.length || !timingSafeEqual(expected, candidate)) return json({ status: "error", message: "Current password is incorrect." }, 400);
    const salt = randomBytes(16).toString("hex");
    const sessionVersion = (user.sessionVersion || 0) + 1;
    const db = await getDb();
    const changed = await db.collection("users").updateOne({ _id: user._id, sessionVersion: user.sessionVersion || 0 }, { $set: { passwordSalt: salt, passwordHash: scryptSync(parsed.data.newPassword, salt, 64).toString("hex"), sessionVersion, updatedAt: new Date() } });
    if (!changed.matchedCount) return json({ status: "error", message: "Your account changed. Sign in again and retry." }, 409);
    await db.collection("passwordResets").deleteMany({ userId: user._id });
    await writeAudit(db, user, "account.password.changed", "user", user._id);
    await createSession({ ...user, sessionVersion });
    return json({ status: "success", message: "Password changed." });
  } catch (error) { return errorResponse(error); }
}
