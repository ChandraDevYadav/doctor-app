import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { sendEmail } from "@/lib/server/email";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, requestAddress } from "@/lib/server/security";
export const runtime = "nodejs";
const schema = z.object({ email: z.string().trim().email().max(254) });
export async function POST(request) {
  try {
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Enter a valid email address." }, 400);
    const db = await getDb();
    if (!await consumeRateLimit(db, "password-reset", `${requestAddress(request)}:${parsed.data.email.toLowerCase()}`, 3, 60 * 60 * 1000)) return json({ status: "error", message: "Please wait before requesting another reset email." }, 429);
    const user = await db.collection("users").findOne({ email: parsed.data.email.toLowerCase(), active: { $ne: false } });
    if (user) {
      const token = randomBytes(32).toString("base64url");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await db.collection("passwordResets").deleteMany({ userId: user._id });
      await db.collection("passwordResets").insertOne({ tokenHash, userId: user._id, expiresAt, createdAt: new Date() });
      const base = process.env.APP_URL || new URL(request.url).origin;
      const link = `${base}/reset-password?token=${encodeURIComponent(token)}`;
      try {
        await sendEmail({ to: user.email, subject: "Reset your Swasthya password", html: `<p>Use the link below to reset your password. It expires in 15 minutes and can only be used once.</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, you can ignore this message.</p>` });
      } catch (error) {
        await db.collection("passwordResets").deleteOne({ tokenHash });
        if (error.message === "Email delivery is not configured") return json({ status: "error", message: "Email password recovery is not configured yet. Contact your clinic administrator." }, 503);
        return json({ status: "error", message: "The reset email could not be sent. Try again later." }, 503);
      }
    }
    return json({ status: "success", message: "If the account exists, a password reset link has been sent." });
  } catch (error) { return errorResponse(error); }
}
