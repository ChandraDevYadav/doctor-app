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
    const page = Math.max(1, Number(new URL(request.url).searchParams.get("page")) || 1);
    const db = await getDb();
    const query = admin.clinicId ? { clinicId: admin.clinicId } : {};
    const [subscribers, total] = await Promise.all([db.collection("newsletters").find(query).sort({ updatedAt: -1 }).skip((page - 1) * 20).limit(20).toArray(), db.collection("newsletters").countDocuments(query)]);
    await writeAudit(db, admin, "newsletter.list.read", "newsletterSubscription");
    return json({ status: "success", total, data: { subscribers: subscribers.map((item) => ({ ...item, _id: String(item._id) })) } });
  } catch (error) { return errorResponse(error); }
}
export async function PATCH(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const body = z.object({ id: z.string().refine(ObjectId.isValid), subscribed: z.boolean() }).safeParse(await readJson(request));
    if (!body.success) return json({ status: "error", message: "Invalid subscription update." }, 400);
    const db = await getDb();
    const result = await db.collection("newsletters").updateOne({ _id: new ObjectId(body.data.id), ...(admin.clinicId ? { clinicId: admin.clinicId } : {}) }, { $set: { subscribed: body.data.subscribed, updatedAt: new Date(), ...(body.data.subscribed ? { consentAt: new Date(), unsubscribedAt: null } : { unsubscribedAt: new Date() }) } });
    if (!result.matchedCount) return json({ status: "error", message: "Subscriber not found." }, 404);
    await writeAudit(db, admin, body.data.subscribed ? "newsletter.resubscribed" : "newsletter.unsubscribed", "newsletterSubscription", body.data.id);
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}
