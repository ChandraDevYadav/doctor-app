import { timingSafeEqual, scryptSync } from "node:crypto";
import { getDb } from "@/lib/server/db";
import { createSession } from "@/lib/server/auth";
import { publicUser } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";

export const runtime = "nodejs";
export async function POST(request) {
  try {
    const { email, password } = (await readJson(request)) || {};
    if (typeof email !== "string" || typeof password !== "string" || password.length > 128) return json({ status: "error", message: "Email or password is incorrect." }, 401);
    const user = await (await getDb()).collection("users").findOne({ email: email.trim().toLowerCase(), active: { $ne: false } });
    const candidate = user ? scryptSync(password, user.passwordSalt, 64) : Buffer.alloc(64);
    const expected = user ? Buffer.from(user.passwordHash, "hex") : Buffer.alloc(64);
    if (!user || expected.length !== candidate.length || !timingSafeEqual(expected, candidate)) return json({ status: "error", message: "Email or password is incorrect." }, 401);
    await createSession(user);
    return json({ status: "success", data: { user: publicUser(user) } });
  } catch (error) { return errorResponse(error); }
}
