import { requireRole } from "@/lib/server/auth";
import { getDb, publicUser } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { randomBytes, scryptSync } from "node:crypto";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
export async function GET(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const status = params.get("status");
    const query = { ...(status ? { isApproved: status } : {}), ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) };
    const db = await getDb();
    const [profiles, total] = await Promise.all([db.collection("doctorProfiles").find(query).sort({ createdAt: -1 }).skip((page - 1) * 10).limit(10).toArray(), db.collection("doctorProfiles").countDocuments(query)]);
    const users = await db.collection("users").find({ _id: { $in: profiles.map((doctor) => doctor.userId) } }).project({ passwordHash: 0, passwordSalt: 0 }).toArray();
    await writeAudit(db, admin, "doctor.list.read", "doctorProfile");
    const byId = new Map(users.map((user) => [String(user._id), user]));
    return json({ status: "success", total, data: { doctors: profiles.map((doctor) => ({ ...doctor, _id: String(doctor._id), userId: byId.get(String(doctor.userId)) })) } });
  } catch (error) { return errorResponse(error); }
}

const createSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email(), password: z.string().min(12).max(128), specialization: z.string().trim().min(2).max(100), experience: z.coerce.number().int().min(0).max(80), fees: z.coerce.number().min(0).max(1000000), profileImage: z.string().max(2000000).optional() });
export async function POST(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const parsed = createSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Check the doctor details and use a password with at least 12 characters." }, 400);
    const data = parsed.data;
    const db = await getDb();
    const salt = randomBytes(16).toString("hex");
    const user = { _id: new ObjectId(), clinicId: admin.clinicId || null, name: data.name, email: data.email.toLowerCase(), role: "doctor", active: true, ...(data.profileImage ? { profileImage: data.profileImage } : {}), passwordSalt: salt, passwordHash: scryptSync(data.password, salt, 64).toString("hex"), createdAt: new Date(), updatedAt: new Date() };
    await db.collection("users").insertOne(user);
    const profile = { _id: new ObjectId(), userId: user._id, clinicId: admin.clinicId || null, specialization: data.specialization, experience: data.experience, fees: data.fees, isApproved: "pending", active: true, createdAt: new Date(), updatedAt: new Date() };
    await db.collection("doctorProfiles").insertOne(profile);
    await writeAudit(db, admin, "doctor.created", "doctorProfile", profile._id);
    return json({ status: "success", data: { doctor: { ...profile, _id: String(profile._id), userId: publicUser(user) } } }, 201);
  } catch (error) { return errorResponse(error); }
}
