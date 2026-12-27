import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { createNotification, writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
export async function PATCH(request, { params }) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    if (!ObjectId.isValid(params.id)) return json({ status: "error", message: "Doctor not found." }, 404);
    const body = z.object({ status: z.enum(["approved", "rejected", "pending"]) }).safeParse(await readJson(request));
    if (!body.success) return json({ status: "error", message: "Invalid approval status." }, 400);
    const db = await getDb();
    const profile = await db.collection("doctorProfiles").findOne({ _id: new ObjectId(params.id), ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) });
    if (!profile) return json({ status: "error", message: "Doctor not found." }, 404);
    const result = await db.collection("doctorProfiles").updateOne({ _id: profile._id, ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) }, { $set: { isApproved: body.data.status, updatedAt: new Date() } });
    if (result.matchedCount) {
      await writeAudit(db, admin, `doctor.${body.data.status}`, "doctorProfile", profile._id);
      await Promise.allSettled([createNotification(db, profile.userId, "clinic", "Doctor account reviewed", `Your doctor account was ${body.data.status}.`, profile._id)]);
    }
    return result.matchedCount ? json({ status: "success" }) : json({ status: "error", message: "Doctor not found." }, 404);
  } catch (error) { return errorResponse(error); }
}
