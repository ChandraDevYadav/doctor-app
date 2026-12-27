import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { consumeRateLimit, createNotification, writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
const schema = z.object({ doctorId: z.string().refine(ObjectId.isValid), date: z.string().date(), timeSlot: z.string().trim().min(1).max(40), notes: z.string().trim().max(1000).optional() });
const toLabel = (minutes) => new Date(Date.UTC(2020, 0, 1, Math.floor(minutes / 60), minutes % 60)).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
export async function POST(request) {
  try {
    const user = await requireRole(["patient"]);
    if (!user) return json({ status: "error", message: "Sign in as a patient to book an appointment." }, 401);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Choose a valid doctor, date, and available time." }, 400);
    const input = parsed.data;
    const date = new Date(`${input.date}T00:00:00.000Z`);
    if (date < new Date(new Date().toISOString().slice(0, 10))) return json({ status: "error", message: "Appointments must be booked for a future date." }, 400);
    const db = await getDb();
    if (!await consumeRateLimit(db, "appointment-booking", String(user._id), 10, 24 * 60 * 60 * 1000)) return json({ status: "error", message: "You have reached today’s appointment request limit." }, 429);
    const doctorId = new ObjectId(input.doctorId);
    const doctor = await db.collection("doctorProfiles").findOne({ _id: doctorId, isApproved: "approved", active: { $ne: false } });
    if (!doctor) return json({ status: "error", message: "This doctor is not available for booking." }, 404);
    const day = new Date(`${input.date}T12:00:00.000Z`).getUTCDay();
    const shift = (doctor.availability || []).find((item) => item.dayOfWeek === day);
    const requestedMinute = toMinutes(input.timeSlot);
    const allowedSlots = [];
    if (shift) for (let minute = Number(shift.startTime.slice(0, 2)) * 60 + Number(shift.startTime.slice(3, 5)); minute + shift.slotMinutes <= Number(shift.endTime.slice(0, 2)) * 60 + Number(shift.endTime.slice(3, 5)); minute += shift.slotMinutes) allowedSlots.push(toLabel(minute));
    if (!allowedSlots.includes(input.timeSlot) || !Number.isFinite(requestedMinute)) return json({ status: "error", message: "Choose a time from the doctor’s published schedule." }, 400);
    const appointment = { patientId: user._id, doctorId, clinicId: doctor.clinicId || null, date, timeSlot: input.timeSlot, fees: doctor.fees || 0, notes: input.notes || "", status: "pending", slotKey: `${doctorId}:${input.date}:${input.timeSlot}`, createdAt: new Date(), updatedAt: new Date() };
    const result = await db.collection("appointments").insertOne(appointment);
    const clinicAdmin = doctor.clinicId ? await db.collection("users").findOne({ clinicId: doctor.clinicId, role: "admin", active: { $ne: false } }, { projection: { _id: 1 } }) : null;
    await Promise.all([
      createNotification(db, user._id, "appointment", "Appointment request received", "Your appointment request is waiting for clinic confirmation.", result.insertedId),
      createNotification(db, doctor.userId, "appointment", "New appointment request", "A patient requested a time on your schedule.", result.insertedId),
      createNotification(db, clinicAdmin?._id, "appointment", "New appointment request", "A patient appointment needs review.", result.insertedId),
    ]);
    await writeAudit(db, user, "appointment.requested", "appointment", result.insertedId);
    return json({ status: "success", data: { appointment: { ...appointment, _id: String(result.insertedId) } } }, 201);
  } catch (error) {
    if (error?.code === 11000) return json({ status: "error", message: "That appointment time was just booked. Please choose another." }, 409);
    return errorResponse(error);
  }
}

function toMinutes(value) {
  const match = /^(\d{1,2}):(\d{2})\s(AM|PM)$/.exec(value);
  if (!match) return NaN;
  const hour = Number(match[1]) % 12 + (match[3] === "PM" ? 12 : 0);
  return hour * 60 + Number(match[2]);
}
