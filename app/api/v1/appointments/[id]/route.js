import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { createNotification, writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
export async function PATCH(request, { params }) {
  try {
    if (!ObjectId.isValid(params.id)) return json({ status: "error", message: "Appointment not found." }, 404);
    const user = await requireRole(["patient", "doctor"]);
    if (!user) return json({ status: "error", message: "Sign in to update this appointment." }, 401);
    const parsed = z.object({ status: z.enum(["confirmed", "completed", "cancelled"]) }).safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Invalid appointment status." }, 400);
    const db = await getDb();
    const id = new ObjectId(params.id);
    let query;
    let allowed;
    if (user.role === "patient") {
      if (parsed.data.status !== "cancelled") return json({ status: "error", message: "Patients can cancel an appointment but cannot change its clinical status." }, 403);
      query = { _id: id, patientId: user._id };
      allowed = ["pending", "confirmed"];
    } else {
      const doctor = await db.collection("doctorProfiles").findOne({ userId: user._id, isApproved: "approved", active: { $ne: false } });
      if (!doctor) return json({ status: "error", message: "An approved doctor profile is required." }, 403);
      if (!["completed", "cancelled"].includes(parsed.data.status)) return json({ status: "error", message: "Doctors can complete or cancel confirmed appointments." }, 403);
      query = { _id: id, doctorId: doctor._id };
      allowed = ["confirmed"];
    }
    query.status = { $in: allowed };
    const update = { $set: { status: parsed.data.status, updatedAt: new Date() } };
    if (parsed.data.status === "cancelled") update.$unset = { slotKey: "" };
    const result = await db.collection("appointments").updateOne(query, update);
    if (!result.matchedCount) return json({ status: "error", message: "This appointment cannot be updated in its current state." }, 409);
    const appointment = await db.collection("appointments").findOne({ _id: id });
    const otherUserId = user.role === "patient" ? (await db.collection("doctorProfiles").findOne({ _id: appointment.doctorId }, { projection: { userId: 1 } }))?.userId : appointment.patientId;
    const recipientId = user.role === "patient" ? otherUserId : appointment.patientId;
    const title = user.role === "patient" ? "Appointment cancelled" : "Appointment updated";
    const body = user.role === "patient" ? "A patient cancelled an appointment on your schedule." : parsed.data.status === "completed" ? "Your doctor marked the appointment completed." : "Your doctor cancelled the appointment.";
    await Promise.allSettled([createNotification(db, recipientId, "appointment", title, body, id)]);
    await writeAudit(db, user, `appointment.${parsed.data.status}`, "appointment", id);
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}
