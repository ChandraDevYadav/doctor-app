import { ObjectId } from "mongodb";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
export async function GET(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const status = params.get("status");
    const query = { ...(status ? { status } : {}), ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) };
    const db = await getDb();
    const [appointments, total] = await Promise.all([db.collection("appointments").find(query).sort({ date: -1 }).skip((page - 1) * 20).limit(20).toArray(), db.collection("appointments").countDocuments(query)]);
    const ids = [...new Set(appointments.flatMap((a) => [a.patientId, a.doctorId].map(String)))].filter(ObjectId.isValid).map((id) => new ObjectId(id));
    const users = await db.collection("users").find({ _id: { $in: ids } }).project({ passwordHash: 0, passwordSalt: 0 }).toArray();
    const profiles = await db.collection("doctorProfiles").find({ _id: { $in: appointments.map((a) => a.doctorId) } }).toArray();
    const userById = new Map(users.map((u) => [String(u._id), u]));
    const profileById = new Map(profiles.map((p) => [String(p._id), p]));
    const rows = appointments.map((a) => ({ ...a, _id: String(a._id), patientId: userById.get(String(a.patientId)), doctorId: { ...profileById.get(String(a.doctorId)), _id: String(a.doctorId), userId: userById.get(String(profileById.get(String(a.doctorId))?.userId)) } }));
    await writeAudit(db, admin, "appointment.list.read", "appointment");
    return json({ status: "success", total, data: { appointments: rows } });
  } catch (error) { return errorResponse(error); }
}
export async function PATCH(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const { id, status } = (await readJson(request)) || {};
    if (!ObjectId.isValid(id) || !["confirmed", "completed", "cancelled"].includes(status)) return json({ status: "error", message: "Invalid appointment update." }, 400);
    const db = await getDb();
    const appointmentId = new ObjectId(id);
    const existing = await db.collection("appointments").findOne({ _id: appointmentId, ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) });
    if (!existing) return json({ status: "error", message: "Appointment not found." }, 404);
    const allowed = { pending: ["confirmed", "cancelled"], confirmed: ["completed", "cancelled"], completed: [], cancelled: [] };
    if (!allowed[existing.status]?.includes(status)) return json({ status: "error", message: "That appointment status change is not allowed." }, 409);
    const update = { status, updatedAt: new Date() };
    const options = { $set: update };
    if (status === "cancelled") options.$unset = { slotKey: "" };
    const result = await db.collection("appointments").updateOne({ _id: appointmentId, status: existing.status, ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) }, options);
    if (result.matchedCount) await writeAudit(db, admin, `appointment.${status}`, "appointment", id);
    return result.matchedCount ? json({ status: "success" }) : json({ status: "error", message: "Appointment not found." }, 404);
  } catch (error) { return errorResponse(error); }
}
