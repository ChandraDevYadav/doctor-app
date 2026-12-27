import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
export const runtime = "nodejs";
export async function GET() {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    if (!admin.clinicId) return json({ status: "error", message: "No clinic is associated with this administrator." }, 404);
    const clinic = await (await getDb()).collection("clinics").findOne({ _id: admin.clinicId, active: { $ne: false } });
    if (!clinic) return json({ status: "error", message: "Clinic not found." }, 404);
    return json({ status: "success", data: { clinic: { ...clinic, _id: String(clinic._id) } } });
  } catch (error) { return errorResponse(error); }
}
export async function PATCH(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    if (!admin.clinicId) return json({ status: "error", message: "No clinic is associated with this administrator." }, 404);
    const parsed = z.object({ name: z.string().trim().min(2).max(120), timezone: z.string().trim().min(3).max(80) }).safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Enter a valid clinic name and timezone." }, 400);
    const db = await getDb();
    const result = await db.collection("clinics").updateOne({ _id: new ObjectId(admin.clinicId) }, { $set: { ...parsed.data, updatedAt: new Date() } });
    return result.matchedCount ? json({ status: "success" }) : json({ status: "error", message: "Clinic not found." }, 404);
  } catch (error) { return errorResponse(error); }
}
