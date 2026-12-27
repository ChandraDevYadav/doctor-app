import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb, publicUser } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";
export async function GET() {
  try {
    const user = await requireRole(["patient", "doctor", "admin"]);
    if (!user) return json({ status: "error", message: "Authentication required." }, 401);
    const data = { user: publicUser(user) };
    if (user.role === "doctor") data.doctorProfile = await (await getDb()).collection("doctorProfiles").findOne({ userId: user._id }, { projection: { userId: 0 } });
    return json({ status: "success", data });
  } catch (error) { return errorResponse(error); }
}
const schema = z.object({ name: z.string().trim().min(2).max(100), phone: z.string().trim().max(30).optional(), notifications: z.object({ email: z.boolean(), sms: z.boolean() }).optional() });
export async function PATCH(request) {
  try {
    const user = await requireRole(["patient", "doctor", "admin"]);
    if (!user) return json({ status: "error", message: "Authentication required." }, 401);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Enter a valid name and phone number." }, 400);
    const update = { name: parsed.data.name, phone: parsed.data.phone || "", updatedAt: new Date(), ...(parsed.data.notifications ? { notificationPreferences: parsed.data.notifications } : {}) };
    const db = await getDb();
    await db.collection("users").updateOne({ _id: user._id }, { $set: update });
    await writeAudit(db, user, "account.profile.updated", "user", user._id);
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}
