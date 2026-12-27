import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";

const COOKIE = "swasthya_session";
const secret = () => {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(value);
};

export async function createSession(user) {
  const token = await new SignJWT({ role: user.role, clinicId: user.clinicId || null, sessionVersion: user.sessionVersion || 0 })
    .setProtectedHeader({ alg: "HS256" }).setSubject(String(user._id))
    .setIssuedAt().setExpirationTime("12h").sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 12,
  });
}

export function clearSession() {
  cookies().set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export async function currentUser() {
  try {
    const token = cookies().get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret());
    const { ObjectId } = await import("mongodb");
    if (!ObjectId.isValid(payload.sub)) return null;
    const db = await getDb();
    const user = await db.collection("users").findOne({ _id: new ObjectId(payload.sub), active: { $ne: false } });
    if (!user || (user.sessionVersion || 0) !== Number(payload.sessionVersion || 0)) return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireRole(roles) {
  const user = await currentUser();
  if (!user || !roles.includes(user.role)) return null;
  return user;
}
