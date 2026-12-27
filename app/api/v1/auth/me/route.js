import { currentUser } from "@/lib/server/auth";
import { getDb, publicUser } from "@/lib/server/db";
import { errorResponse, json } from "@/lib/server/http";
export const runtime = "nodejs";
export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return json({ status: "error", message: "Authentication required." }, 401);
    const data = { user: publicUser(user) };
    if (user.role === "doctor") data.doctorProfile = await (await getDb()).collection("doctorProfiles").findOne({ userId: user._id }, { projection: { userId: 0 } });
    return json({ status: "success", data });
  } catch (error) { return errorResponse(error); }
}
