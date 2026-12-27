export function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}

export function errorResponse(error) {
  if (error?.code === 11000) return json({ status: "error", message: "An account with that email already exists." }, 409);
  if (error?.message?.includes("not configured")) return json({ status: "error", message: "The database is not configured. Add MONGODB_URI and SESSION_SECRET to .env.local." }, 503);
  console.error("API request failed", error);
  return json({ status: "error", message: "The request could not be completed." }, 500);
}
