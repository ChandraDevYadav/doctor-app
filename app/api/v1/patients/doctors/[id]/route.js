import { ObjectId } from "mongodb";
import { getDb } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  try {
    if (!ObjectId.isValid(params.id)) return json({ status: "error", message: "Doctor not found." }, 404);
    const db = await getDb();
    const profile = await db.collection("doctorProfiles").findOne({ _id: new ObjectId(params.id), isApproved: "approved", active: { $ne: false } });
    if (!profile) return json({ status: "error", message: "Doctor not found." }, 404);
    const user = await db.collection("users").findOne({ _id: profile.userId, role: "doctor", active: { $ne: false } }, { projection: { name: 1, profileImage: 1 } });
    if (!user) return json({ status: "error", message: "Doctor not found." }, 404);
    const clinic = profile.clinicId ? await db.collection("clinics").findOne({ _id: profile.clinicId }, { projection: { name: 1 } }) : null;
    return json({ status: "success", data: { doctor: { ...profile, _id: String(profile._id), userId: String(profile.userId), name: user.name, profileImage: user.profileImage || "", clinicName: clinic?.name || "" } } });
  } catch (error) { return errorResponse(error); }
}
