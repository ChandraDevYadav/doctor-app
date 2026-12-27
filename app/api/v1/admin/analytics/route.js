import { requireRole } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";
export const runtime = "nodejs";
export async function GET(request) {
  try {
    const admin = await requireRole(["admin"]);
    if (!admin) return json({ status: "error", message: "Administrator access required." }, 403);
    const db = await getDb();
    const clinicQuery = admin.clinicId ? { clinicId: admin.clinicId } : {};
    const appointmentQuery = { ...clinicQuery };
    const months = new URL(request.url).searchParams.get("months") === "12" ? 12 : 6;
    const currentMonth = new Date();
    currentMonth.setUTCDate(1);
    currentMonth.setUTCHours(0, 0, 0, 0);
    currentMonth.setUTCMonth(currentMonth.getUTCMonth() - (months - 1));
    const [clinicUsers, totalDoctors, totalAppointments, appointmentsByStatus, patientIds] = await Promise.all([
      db.collection("users").find({ ...clinicQuery, active: { $ne: false } }).project({ _id: 1 }).toArray(),
      db.collection("doctorProfiles").countDocuments({ ...clinicQuery, isApproved: "approved", active: { $ne: false } }),
      db.collection("appointments").countDocuments(appointmentQuery),
      db.collection("appointments").aggregate([{ $match: appointmentQuery }, { $group: { _id: "$status", count: { $sum: 1 } } }]).toArray(),
      db.collection("appointments").distinct("patientId", appointmentQuery),
    ]);
    const totalUsers = new Set([...clinicUsers.map((item) => String(item._id)), ...patientIds.map(String)]).size;
    const monthly = await db.collection("appointments").aggregate([
      { $match: { ...appointmentQuery, status: "completed", date: { $gte: currentMonth } } },
      { $group: { _id: { year: { $year: "$date" }, month: { $month: "$date" } }, revenue: { $sum: { $ifNull: ["$fees", 0] } } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $project: { _id: { $concat: [{ $toString: "$_id.year" }, "-", { $cond: [{ $lt: ["$_id.month", 10] }, { $concat: ["0", { $toString: "$_id.month" }] }, { $toString: "$_id.month" }] }] }, revenue: 1 } },
    ]).toArray();
    return json({ status: "success", data: { totalUsers, totalDoctors, totalAppointments, totalRevenue: monthly.reduce((sum, item) => sum + item.revenue, 0), appointmentsByStatus, monthlyRevenue: monthly, revenueMonths: months } });
  } catch (error) { return errorResponse(error); }
}
