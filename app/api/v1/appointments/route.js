import { ObjectId } from "mongodb";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await requireRole(["patient", "doctor"]);
    if (!user) return json({ status: "error", message: "Sign in to view appointments." }, 401);
    const db = await getDb();
    let query;
    if (user.role === "patient") query = { patientId: user._id };
    else {
      const profile = await db.collection("doctorProfiles").findOne({ userId: user._id, active: { $ne: false } });
      if (!profile) return json({ status: "error", message: "Doctor profile not found." }, 404);
      query = { doctorId: profile._id };
    }
    const appointments = await db.collection("appointments").find(query).sort({ date: -1, createdAt: -1 }).limit(100).toArray();
    const doctorIds = user.role === "patient" ? appointments.map((item) => item.doctorId) : [];
    const profiles = doctorIds.length ? await db.collection("doctorProfiles").find({ _id: { $in: doctorIds } }).toArray() : [];
    const profileById = new Map(profiles.map((item) => [String(item._id), item]));
    const relatedUserIds = user.role === "patient"
      ? profiles.map((item) => item.userId)
      : appointments.map((item) => item.patientId);
    const validIds = [...new Set(relatedUserIds.map(String))].filter(ObjectId.isValid).map((id) => new ObjectId(id));
    const relatedUsers = validIds.length ? await db.collection("users").find({ _id: { $in: validIds }, active: { $ne: false } }).project({ passwordHash: 0, passwordSalt: 0 }).toArray() : [];
    const userById = new Map(relatedUsers.map((item) => [String(item._id), item]));
    await writeAudit(db, user, "appointment.list.read", "appointment");
    return json({ status: "success", data: { appointments: appointments.map((item) => {
      const profile = profileById.get(String(item.doctorId));
      return { ...item, _id: String(item._id), ...(user.role === "patient"
        ? { doctor: profile ? { ...profile, _id: String(profile._id), user: userById.get(String(profile.userId)) } : null }
        : { patient: userById.get(String(item.patientId)) }) };
    }) } });
  } catch (error) { return errorResponse(error); }
}
