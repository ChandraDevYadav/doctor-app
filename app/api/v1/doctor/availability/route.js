import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
import { z } from "zod";

export const runtime = "nodejs";
const scheduleSchema = z.object({
  availability: z.array(z.object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    slotMinutes: z.number().int().refine((value) => [15, 30, 60].includes(value)),
  })).max(7),
}).superRefine((data, context) => {
  const days = new Set();
  data.availability.forEach((slot, index) => {
    if (days.has(slot.dayOfWeek)) context.addIssue({ code: "custom", path: ["availability", index, "dayOfWeek"], message: "Each day can appear only once." });
    days.add(slot.dayOfWeek);
    if (slot.startTime >= slot.endTime) context.addIssue({ code: "custom", path: ["availability", index, "endTime"], message: "End time must be after start time." });
  });
});

async function doctorProfile(user) {
  const db = await getDb();
  const profile = await db.collection("doctorProfiles").findOne({ userId: user._id, active: { $ne: false } });
  return { db, profile };
}

export async function GET() {
  try {
    const user = await requireRole(["doctor"]);
    if (!user) return json({ status: "error", message: "Doctor sign in required." }, 403);
    const { profile } = await doctorProfile(user);
    if (!profile) return json({ status: "error", message: "Doctor profile not found." }, 404);
    return json({ status: "success", data: { availability: profile.availability || [] } });
  } catch (error) { return errorResponse(error); }
}

export async function PUT(request) {
  try {
    const user = await requireRole(["doctor"]);
    if (!user) return json({ status: "error", message: "Doctor sign in required." }, 403);
    const parsed = scheduleSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Check each day and appointment time in the schedule." }, 400);
    const { db, profile } = await doctorProfile(user);
    if (!profile) return json({ status: "error", message: "Doctor profile not found." }, 404);
    await db.collection("doctorProfiles").updateOne({ _id: profile._id, userId: user._id }, { $set: { availability: parsed.data.availability, updatedAt: new Date() } });
    await writeAudit(db, user, "doctor.availability.updated", "doctorProfile", profile._id);
    return json({ status: "success", data: { availability: parsed.data.availability } });
  } catch (error) { return errorResponse(error); }
}
