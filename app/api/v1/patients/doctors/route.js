import { getDb } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const search = params.get("search")?.trim().toLowerCase();
    const db = await getDb();
    const query = { isApproved: "approved", active: { $ne: false } };
    const [allProfiles, total] = await Promise.all([
      db.collection("doctorProfiles").find(query).sort({ createdAt: -1 }).limit(500).toArray(),
      db.collection("doctorProfiles").countDocuments(query),
    ]);
    const users = allProfiles.length ? await db.collection("users").find({ _id: { $in: allProfiles.map((item) => item.userId) }, active: { $ne: false }, role: "doctor" }).project({ name: 1, profileImage: 1 }).toArray() : [];
    const byId = new Map(users.map((user) => [String(user._id), user]));
    let doctors = allProfiles.flatMap((profile) => {
      const user = byId.get(String(profile.userId));
      if (!user || (search && !`${user.name} ${profile.specialization}`.toLowerCase().includes(search))) return [];
      return [{ ...profile, _id: String(profile._id), userId: { ...user, _id: String(user._id) } }];
    });
    const filteredTotal = doctors.length;
    doctors = doctors.slice((page - 1) * 12, page * 12);
    return json({ status: "success", total: search ? filteredTotal : total, data: { doctors, page, pageSize: 12 } });
  } catch (error) { return errorResponse(error); }
}
