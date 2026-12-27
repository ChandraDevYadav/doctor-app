import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { writeAudit } from "@/lib/server/security";
export const runtime = "nodejs";

const resources = {
  stats: { collection: "", key: "stats", editable: false },
  departments: { collection: "departments", key: "departments", editable: true },
  services: { collection: "services", key: "services", editable: true },
  specializations: { collection: "doctorProfiles", key: "specializations", editable: false },
  "feedback-stories": { collection: "feedbackStories", key: "stories", editable: true },
};
const contentSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(3000).optional().default(""),
  image: z.string().trim().max(500).optional().default(""),
  tabimage: z.string().trim().max(500).optional().default(""),
  bgColor: z.string().trim().max(40).optional(),
  layoutType: z.enum(["card", "split"]).optional().default("card"),
  features: z.array(z.string().trim().min(1).max(100)).max(12).optional().default([]),
  name: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  active: z.boolean().optional().default(true),
});

export async function GET(_request, { params }) {
  try {
    const resource = resources[params.collection];
    if (!resource) return json({ status: "error", message: "Content resource not found." }, 404);
    const db = await getDb();
    if (params.collection === "stats") {
      const [patients, doctors, appointments] = await Promise.all([
        db.collection("users").countDocuments({ role: "patient", active: { $ne: false } }),
        db.collection("doctorProfiles").countDocuments({ isApproved: "approved", active: { $ne: false } }),
        db.collection("appointments").countDocuments({ status: "completed" }),
      ]);
      return json({ status: "success", data: { patients, doctors, experience: 0, diagnosis: appointments } });
    }
    if (params.collection === "specializations") {
      const values = await db.collection("doctorProfiles").distinct("specialization", { isApproved: "approved", active: { $ne: false } });
      return json({ status: "success", data: { specializations: values.sort() } });
    }
    const items = await db.collection(resource.collection).find({ active: { $ne: false } }).sort({ createdAt: -1 }).limit(200).toArray();
    return json({ status: "success", data: { [resource.key]: items.map((item) => ({ ...item, _id: String(item._id) })) } });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request, { params }) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const resource = resources[params.collection];
    if (!resource?.editable) return json({ status: "error", message: "This content resource cannot be edited here." }, 404);
    const parsed = contentSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ status: "error", message: "Check the content fields and try again." }, 400);
    const item = { ...parsed.data, createdAt: new Date(), updatedAt: new Date() };
    const db = await getDb();
    const result = await db.collection(resource.collection).insertOne(item);
    await writeAudit(db, admin, "content.created", resource.collection, result.insertedId);
    return json({ status: "success", data: { item: { ...item, _id: String(result.insertedId) } } }, 201);
  } catch (error) { return errorResponse(error); }
}

export async function PATCH(request, { params }) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const resource = resources[params.collection];
    if (!resource?.editable) return json({ status: "error", message: "This content resource cannot be edited here." }, 404);
    const body = await readJson(request);
    if (!ObjectId.isValid(body?.id)) return json({ status: "error", message: "Content item not found." }, 404);
    const parsed = contentSchema.safeParse(body);
    if (!parsed.success) return json({ status: "error", message: "Check the content fields and try again." }, 400);
    const db = await getDb();
    const result = await db.collection(resource.collection).updateOne({ _id: new ObjectId(body.id) }, { $set: { ...parsed.data, updatedAt: new Date() } });
    if (!result.matchedCount) return json({ status: "error", message: "Content item not found." }, 404);
    await writeAudit(db, admin, "content.updated", resource.collection, body.id);
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}

export async function DELETE(request, { params }) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const resource = resources[params.collection];
    if (!resource?.editable) return json({ status: "error", message: "This content resource cannot be edited here." }, 404);
    const id = new URL(request.url).searchParams.get("id");
    if (!ObjectId.isValid(id)) return json({ status: "error", message: "Content item not found." }, 404);
    const db = await getDb();
    const result = await db.collection(resource.collection).updateOne({ _id: new ObjectId(id) }, { $set: { active: false, updatedAt: new Date() } });
    if (!result.matchedCount) return json({ status: "error", message: "Content item not found." }, 404);
    await writeAudit(db, admin, "content.deactivated", resource.collection, id);
    return json({ status: "success" });
  } catch (error) { return errorResponse(error); }
}
