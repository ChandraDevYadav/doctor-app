import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
const updateSchema = z.object({ id: z.string().refine(ObjectId.isValid), active: z.boolean() });
export async function GET(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const page = Math.max(1, Number(new URL(request.url).searchParams.get("page")) || 1);
    const db = await getDb();
    const patientIds = admin.clinicId ? await db.collection("appointments").distinct("patientId", { clinicId: admin.clinicId }) : [];
    const query = admin.clinicId ? { $or: [{ clinicId: admin.clinicId }, { _id: { $in: patientIds } }] } : {};
    const [users, total] = await Promise.all([db.collection("users").find(query).project({ passwordHash: 0, passwordSalt: 0 }).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).toArray(), db.collection("users").countDocuments(query)]);
    await writeAudit(db, admin, "user.list.read", "user");
    return json({ status: "success", total, data: { users: users.map((user) => ({ ...user, _id: String(user._id) })) } });
  } catch (error) { return errorResponse(error); }
}

export async function PATCH(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const parsed = updateSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Choose a valid account and status." }, 400);
    const db = await getDb();
    const query = { _id: new ObjectId(parsed.data.id), ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) };
    const target = await db.collection("users").findOne(query, { projection: { role: 1 } });
    if (!target) return json({ status: "error", message: "Account not found in this clinic." }, 404);
    if (target.role === "admin") return json({ status: "error", message: "Admin accounts cannot be changed here." }, 403);
    const updatedAt = new Date();
    await db.collection("users").updateOne(query, { $set: { active: parsed.data.active, updatedAt }, ...(!parsed.data.active ? { $inc: { sessionVersion: 1 } } : {}) });
    if (target.role === "doctor") {
      await db.collection("doctorProfiles").updateOne({ userId: target._id }, { $set: { active: parsed.data.active, updatedAt } });
    }
    await writeAudit(db, admin, parsed.data.active ? "user.activated" : "user.deactivated", "user", target._id);
    return json({ status: "success", data: { active: parsed.data.active } });
  } catch (error) { return errorResponse(error); }
}
