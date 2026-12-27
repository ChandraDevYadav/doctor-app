import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
export async function GET() {
  try {
    const user = await requireRole(["patient", "doctor"]);
    if (!user) return json({ status: "error", message: "Authentication required." }, 401);
    const db = await getDb();
    if (user.role === "patient") {
      const records = await db.collection("medicalRecords").find({ patientId: user._id }).sort({ createdAt: -1 }).limit(100).toArray();
      await writeAudit(db, user, "medical-record.list.read", "medicalRecord");
      return json({ status: "success", data: { records: records.map((item) => ({ ...item, _id: String(item._id) })) } });
    }
    const profile = await db.collection("doctorProfiles").findOne({ userId: user._id, isApproved: "approved", active: { $ne: false } });
    if (!profile) return json({ status: "error", message: "An approved doctor profile is required." }, 403);
    const records = await db.collection("medicalRecords").find({ doctorId: profile._id }).sort({ createdAt: -1 }).limit(100).toArray();
    await writeAudit(db, user, "medical-record.list.read", "medicalRecord");
    return json({ status: "success", data: { records: records.map((item) => ({ ...item, _id: String(item._id) })) } });
  } catch (error) { return errorResponse(error); }
}
const schema = z.object({ appointmentId: z.string().refine(ObjectId.isValid), title: z.string().trim().min(2).max(120), note: z.string().trim().min(1).max(12000) });
export async function POST(request) {
  try {
    const user = await requireRole(["doctor"]);
    if (!user) return json({ status: "error", message: "Doctor sign-in required." }, 403);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Provide an appointment, title, and note." }, 400);
    const db = await getDb();
    const doctor = await db.collection("doctorProfiles").findOne({ userId: user._id, isApproved: "approved", active: { $ne: false } });
    if (!doctor) return json({ status: "error", message: "An approved doctor profile is required." }, 403);
    const appointment = await db.collection("appointments").findOne({ _id: new ObjectId(parsed.data.appointmentId), doctorId: doctor._id, status: { $in: ["confirmed", "completed"] } });
    if (!appointment) return json({ status: "error", message: "The appointment was not found or is not available for documentation." }, 404);
    const record = { _id: new ObjectId(), patientId: appointment.patientId, doctorId: doctor._id, clinicId: doctor.clinicId || null, appointmentId: appointment._id, title: parsed.data.title, note: parsed.data.note, authorId: user._id, createdAt: new Date(), updatedAt: new Date() };
    await db.collection("medicalRecords").insertOne(record);
    await writeAudit(db, user, "medical-record.created", "medicalRecord", record._id);
    return json({ status: "success", data: { record: { ...record, _id: String(record._id) } } }, 201);
  } catch (error) { return errorResponse(error); }
}
