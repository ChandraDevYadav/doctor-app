import { ObjectId } from "mongodb";
import { currentUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return json({ status: "error", message: "Authentication required." }, 401);
    const db = await getDb();
    const notifications = await db.collection("notifications").find({ recipientId: user._id }).sort({ createdAt: -1 }).limit(50).toArray();
    return json({ status: "success", data: { notifications: notifications.map((item) => ({ ...item, _id: String(item._id) })) } });
  } catch (error) { return errorResponse(error); }
}

export async function PATCH(request) {
  try {
    const user = await currentUser();
    if (!user) return json({ status: "error", message: "Authentication required." }, 401);
    const body = await readJson(request);
    const ids = Array.isArray(body?.ids) ? body.ids.filter((id) => typeof id === "string" && ObjectId.isValid(id)).slice(0, 50) : [];
    const query = { recipientId: user._id, readAt: null };
    if (ids.length) query._id = { $in: ids.map((id) => new ObjectId(id)) };
    const db = await getDb();
    const result = await db.collection("notifications").updateMany(query, { $set: { readAt: new Date() } });
    await writeAudit(db, user, "notification.read", "notification");
    return json({ status: "success", data: { updated: result.modifiedCount } });
  } catch (error) { return errorResponse(error); }
}
