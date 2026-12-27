import { MongoClient } from "mongodb";

const globalForMongo = globalThis;
const uri = process.env.MONGODB_URI;
let clientPromise = globalForMongo.__swasthyaMongoClientPromise;
let dbPromise = globalForMongo.__swasthyaDbReadyPromise;

export async function getDb() {
  if (!uri) throw new Error("MONGODB_URI is not configured");
  if (!clientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    clientPromise = client.connect().catch((error) => {
      clientPromise = null;
      dbPromise = null;
      globalForMongo.__swasthyaMongoClientPromise = null;
      globalForMongo.__swasthyaDbReadyPromise = null;
      throw error;
    });
    globalForMongo.__swasthyaMongoClientPromise = clientPromise;
  }
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB || "swasthya");
  if (!dbPromise) {
    dbPromise = Promise.all([
      db.collection("users").createIndex({ email: 1 }, { unique: true, name: "users_email_unique" }),
      db.collection("users").createIndex({ clinicId: 1, role: 1, active: 1 }),
      db.collection("doctorProfiles").createIndex({ userId: 1 }, { unique: true, name: "doctor_user_unique" }),
      db.collection("doctorProfiles").createIndex({ clinicId: 1, isApproved: 1, active: 1 }),
      db.collection("appointments").createIndex({ slotKey: 1 }, { unique: true, sparse: true, name: "appointment_slot_unique" }),
      db.collection("appointments").createIndex({ clinicId: 1, date: 1, status: 1 }),
      db.collection("appointments").createIndex({ patientId: 1, date: -1 }),
      db.collection("appointments").createIndex({ doctorId: 1, date: -1 }),
      db.collection("medicalRecords").createIndex({ patientId: 1, createdAt: -1 }),
      db.collection("medicalRecords").createIndex({ doctorId: 1, createdAt: -1 }),
      db.collection("notifications").createIndex({ recipientId: 1, createdAt: -1 }),
      db.collection("consentEvents").createIndex({ userId: 1, createdAt: -1 }),
      db.collection("passwordResets").createIndex({ tokenHash: 1 }, { unique: true }),
      db.collection("passwordResets").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("rateLimitBuckets").createIndex({ key: 1, windowStart: 1 }, { unique: true, name: "rate_limit_bucket_unique" }),
      db.collection("rateLimitBuckets").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("newsletters").createIndex({ email: 1 }, { unique: true, name: "newsletter_email_unique" }),
      db.collection("auditEvents").createIndex({ clinicId: 1, createdAt: -1 }),
    ]).then(() => db).catch((error) => {
      dbPromise = null;
      globalForMongo.__swasthyaDbReadyPromise = null;
      throw error;
    });
    globalForMongo.__swasthyaDbReadyPromise = dbPromise;
  }
  return dbPromise;
}

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash, passwordSalt, ...safe } = user;
  return { ...safe, _id: String(safe._id) };
}
