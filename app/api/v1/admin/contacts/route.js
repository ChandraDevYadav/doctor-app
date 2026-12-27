import { ObjectId } from "mongodb";
import { z } from "zod";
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
    const [messages, total] = await Promise.all([db.collection("contactMessages").find(query).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).toArray(), db.collection("contactMessages").countDocuments(query)]);
    await writeAudit(db, admin, "contact-message.list.read", "contactMessage");
    return json({ status: "success", total, data: { messages: messages.map((item) => ({ ...item, _id: String(item._id) })) } });
  } catch (error) { return errorResponse(error); }
}
export async function PATCH(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const body = z.object({ id: z.string().refine(ObjectId.isValid), status: z.enum(["new", "read", "resolved"]) }).safeParse(await readJson(request));
    if (!body.success) return json({ status: "error", message: "Invalid message update." }, 400);
    const db = await getDb();
    const result = await db.collection("contactMessages").updateOne({ _id: new ObjectId(body.data.id), ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) }, { $set: { status: body.data.status, updatedAt: new Date() } });
    if (!result.matchedCount) return json({ status: "error", message: "Message not found." }, 404);
    await writeAudit(db, admin, `contact-message.${body.data.status}`, "contactMessage", body.data.id);
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}
