import { getDb } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";

export const runtime = "nodejs";

const resources = {
  departments: { collection: "departments", key: "departments" },
  services: { collection: "services", key: "services" },
  "feedback-stories": { collection: "feedbackStories", key: "stories" },
};

export async function GET(_request, { params }) {
  try {
    const db = await getDb();
    if (params.collection === "stats") {
      const [patients, doctors, completedAppointments] = await Promise.all([
        db.collection("users").countDocuments({ role: "patient", active: { $ne: false } }),
        db.collection("doctorProfiles").countDocuments({ isApproved: "approved", active: { $ne: false } }),
        db.collection("appointments").countDocuments({ status: "completed" }),
      ]);
      const experience = await db.collection("doctorProfiles").aggregate([
        { $match: { isApproved: "approved", active: { $ne: false } } },
        { $group: { _id: null, total: { $sum: { $ifNull: ["$experience", 0] } } } },
      ]).toArray();
      return json({ status: "success", data: { patients, doctors, experience: experience[0]?.total || 0, diagnosis: completedAppointments } });
    }
    if (params.collection === "specializations") {
      const values = await db.collection("doctorProfiles").distinct("specialization", { isApproved: "approved", active: { $ne: false } });
      return json({ status: "success", data: { specializations: values.filter(Boolean).sort() } });
    }
    const resource = resources[params.collection];
    if (!resource) return json({ status: "error", message: "Content resource not found." }, 404);
    const items = await db.collection(resource.collection).find({ active: { $ne: false } }).sort({ createdAt: -1 }).limit(200).toArray();
    return json({ status: "success", data: { [resource.key]: items.map((item) => ({ ...item, _id: String(item._id) })) } });
  } catch (error) { return errorResponse(error); }
}
