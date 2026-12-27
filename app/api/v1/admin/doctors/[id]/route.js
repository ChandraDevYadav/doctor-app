import { ObjectId } from "mongodb";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { z } from "zod";
export const runtime = "nodejs";
const schema = z.object({ name: z.string().trim().min(2).max(100).optional(), email: z.string().trim().email().optional(), specialization: z.string().trim().min(2).max(100).optional(), experience: z.coerce.number().int().min(0).max(80).optional(), fees: z.coerce.number().min(0).max(1000000).optional(), profileImage: z.string().max(2000000).optional() });
export async function PATCH(request, { params }) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    if (!ObjectId.isValid(params.id)) return json({ status: "error", message: "Doctor not found." }, 404);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Invalid doctor details." }, 400);
    const db = await getDb();
    const profileId = new ObjectId(params.id);
    const profile = await db.collection("doctorProfiles").findOne({ _id: profileId, ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) });
    if (!profile) return json({ status: "error", message: "Doctor not found." }, 404);
    const { name, email, specialization, experience, fees, profileImage } = parsed.data;
    if (name || email || profileImage !== undefined) await db.collection("users").updateOne({ _id: profile.userId }, { $set: { ...(name ? { name } : {}), ...(email ? { email: email.toLowerCase() } : {}), ...(profileImage !== undefined ? { profileImage } : {}), updatedAt: new Date() } });
    await db.collection("doctorProfiles").updateOne({ _id: profileId }, { $set: { ...(specialization ? { specialization } : {}), ...(experience !== undefined ? { experience } : {}), ...(fees !== undefined ? { fees } : {}), updatedAt: new Date() } });
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}
export async function DELETE(_request, { params }) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    if (!ObjectId.isValid(params.id)) return json({ status: "error", message: "Doctor not found." }, 404);
    const db = await getDb();
    const profile = await db.collection("doctorProfiles").findOne({ _id: new ObjectId(params.id), ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) });
    if (!profile) return json({ status: "error", message: "Doctor not found." }, 404);
    await Promise.all([db.collection("doctorProfiles").updateOne({ _id: profile._id }, { $set: { active: false, updatedAt: new Date() } }), db.collection("users").updateOne({ _id: profile.userId }, { $set: { active: false, updatedAt: new Date() } })]);
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}
