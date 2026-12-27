import { createHash } from "node:crypto";

export async function consumeRateLimit(db, scope, value, limit, windowMs) {
  const digest = createHash("sha256").update(`${scope}:${value}`).digest("hex");
  const now = new Date();
  const windowStart = Math.floor(now.getTime() / windowMs) * windowMs;
  const windowDate = new Date(windowStart);
  const buckets = db.collection("rateLimitBuckets");
  try {
    const result = await buckets.findOneAndUpdate(
      { key: digest, windowStart: windowDate, count: { $lt: limit } },
      { $inc: { count: 1 }, $setOnInsert: { key: digest, windowStart: windowDate, expiresAt: new Date(windowStart + windowMs * 2) } },
      { upsert: true, returnDocument: "after" },
    );
    return Boolean(result);
  } catch (error) {
    if (error?.code === 11000) return false;
    throw error;
  }
}

export async function writeAudit(db, actor, action, resourceType, resourceId) {
  try {
    await db.collection("auditEvents").insertOne({
      actorId: actor?._id || null,
      actorRole: actor?.role || "system",
      clinicId: actor?.clinicId || null,
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : null,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Audit event write failed", error?.code || "unknown");
  }
}

export async function createNotification(db, recipientId, type, title, body, resourceId = null) {
  if (!recipientId) return;
  await db.collection("notifications").insertOne({ recipientId, type, title, body, resourceId: resourceId ? String(resourceId) : null, readAt: null, createdAt: new Date() });
}

export function requestAddress(request) {
  return request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
