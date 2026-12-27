import nextEnv from "@next/env";
import { randomBytes, scryptSync } from "node:crypto";
import { MongoClient, ObjectId } from "mongodb";

nextEnv.loadEnvConfig(process.cwd());

if (process.argv[2] !== "--demo") {
  console.error("Run this only intentionally with: npm run seed:demo");
  process.exit(2);
}
if (process.env.NODE_ENV === "production") {
  console.error("Demo seeding is disabled in production.");
  process.exit(2);
}
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Configure the local database before seeding.");
  process.exit(2);
}

const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
const db = client.db(process.env.MONGODB_DB || "swasthya");
const now = new Date();
const doctors = [
  { slug: "maya-rai", name: "Dr. Demo Maya Rai", specialization: "Family Medicine", experience: 12, fees: 900, days: [0, 1, 2, 3, 4] },
  { slug: "arjun-shrestha", name: "Dr. Demo Arjun Shrestha", specialization: "Cardiology", experience: 16, fees: 1500, days: [1, 2, 3, 4, 5] },
  { slug: "sita-karki", name: "Dr. Demo Sita Karki", specialization: "Pediatrics", experience: 9, fees: 1100, days: [0, 2, 4, 5] },
  { slug: "nabin-gurung", name: "Dr. Demo Nabin Gurung", specialization: "Orthopedics", experience: 14, fees: 1300, days: [0, 1, 3, 5] },
  { slug: "anita-thapa", name: "Dr. Demo Anita Thapa", specialization: "Dermatology", experience: 8, fees: 1000, days: [1, 2, 4, 6] },
  { slug: "roshan-adhikari", name: "Dr. Demo Roshan Adhikari", specialization: "Neurology", experience: 18, fees: 1800, days: [0, 2, 3, 5] },
  { slug: "kabita-basnet", name: "Dr. Demo Kabita Basnet", specialization: "Gynecology", experience: 11, fees: 1400, days: [1, 3, 4, 6] },
  { slug: "suman-paudel", name: "Dr. Demo Suman Paudel", specialization: "Ophthalmology", experience: 10, fees: 1200, days: [0, 2, 4, 5] },
  { slug: "priya-shah", name: "Dr. Demo Priya Shah", specialization: "Psychiatry", experience: 7, fees: 1250, days: [1, 2, 5, 6] },
  { slug: "deepak-kc", name: "Dr. Demo Deepak KC", specialization: "ENT", experience: 13, fees: 1150, days: [0, 1, 3, 4] },
];

const departments = [
  ["family-medicine", "Family Medicine", "Primary care for routine health needs, prevention, and ongoing wellness."],
  ["cardiology", "Cardiology", "Heart health consultations and coordinated follow-up care."],
  ["pediatrics", "Pediatrics", "Care and health guidance for children and families."],
  ["orthopedics", "Orthopedics", "Consultations for bones, joints, mobility, and musculoskeletal health."],
  ["dermatology", "Dermatology", "Clinic visits for skin, hair, and nail concerns."],
  ["neurology", "Neurology", "Specialist consultations for nervous system health."],
  ["gynecology", "Gynecology", "Women's health consultations and preventive care."],
  ["ophthalmology", "Ophthalmology", "Eye health consultations and vision care."],
  ["psychiatry", "Psychiatry", "Confidential mental wellness consultations with a qualified clinician."],
  ["ent", "Ear, Nose & Throat", "Consultations for ear, nose, throat, and related concerns."],
];

const services = [
  ["consultation", "Clinic consultation", "Book a scheduled consultation with a clinic doctor.", ["Doctor-led care", "Appointment requests", "Patient record access"]],
  ["follow-up", "Follow-up visits", "Keep follow-up appointments and visit notes together in your patient account.", ["Visit history", "Clinician notes", "Appointment status"]],
  ["preventive-screening", "Preventive screening", "Discuss age-appropriate preventive checks with a qualified clinician.", ["Clinician consultation", "Personalized discussion"]],
  ["pediatric-checkup", "Child wellness visit", "Routine child wellness appointments with the pediatric care team.", ["Family-friendly care", "Scheduled visits"]],
  ["heart-consult", "Heart health consultation", "A clinician-led visit to discuss heart health questions and follow-up.", ["Cardiology team", "Appointment requests"]],
  ["skin-consult", "Skin consultation", "Discuss skin health concerns with a dermatology clinician.", ["Specialist visit", "Private consultation"]],
  ["bone-joint", "Bone and joint consultation", "Consult an orthopedic clinician about mobility or joint concerns.", ["Orthopedic team", "Visit follow-up"]],
  ["eye-consult", "Eye health consultation", "Schedule a clinic visit for eye health and vision questions.", ["Eye care team", "Appointment requests"]],
  ["wellness-consult", "Mental wellness consultation", "Request a confidential conversation with a qualified mental health clinician.", ["Clinician-led care", "Follow-up options"]],
  ["ent-consult", "ENT consultation", "Schedule a visit with the ear, nose, and throat care team.", ["Specialist visit", "Clinic follow-up"]],
];

const feedback = [
  ["appointments", "A clearer way to manage appointments", "Demo story: appointment requests and visit details are organized in one clinic workspace."],
  ["care-team", "Finding the right care team", "Demo story: specialty information helped a visitor explore the clinic directory."],
  ["follow-up", "Keeping follow-ups in view", "Demo story: a patient can review appointment status from their account."],
  ["booking", "A simpler booking request", "Demo story: the appointment form guides a patient through an available time."],
  ["clinic-info", "Clinic details in one place", "Demo story: patients can find clinic services and contact information online."],
  ["doctor-profile", "Helpful doctor profiles", "Demo story: clinician profiles make experience and specialties easier to compare."],
  ["family-care", "Support for family care", "Demo story: families can explore the pediatric and family medicine departments."],
  ["care-notes", "Visit notes for follow-up", "Demo story: clinician-authored notes can be reviewed in the patient account."],
  ["digital-access", "Convenient digital access", "Demo story: patients can review appointments and clinic resources online."],
  ["wellness", "A welcoming clinic experience", "Demo story: a patient-centered site helps visitors understand available services."],
];

const contacts = [
  ["hours", "Demo visitor 01", "visitor01@demo.swasthya.example", "General", "Could you share the clinic's weekday opening hours?"],
  ["specialty", "Demo visitor 02", "visitor02@demo.swasthya.example", "Cardiology", "I would like information about requesting a cardiology appointment."],
  ["pediatric", "Demo visitor 03", "visitor03@demo.swasthya.example", "Pediatrics", "Please let me know how to book a routine child wellness visit."],
  ["follow-up", "Demo visitor 04", "visitor04@demo.swasthya.example", "General", "Can the clinic help me arrange a follow-up appointment?"],
  ["records", "Demo visitor 05", "visitor05@demo.swasthya.example", "General", "Where can a patient review a clinician's visit note?"],
  ["fees", "Demo visitor 06", "visitor06@demo.swasthya.example", "General", "Could you explain where consultation fees are listed?"],
  ["availability", "Demo visitor 07", "visitor07@demo.swasthya.example", "Orthopedics", "I am looking for information about orthopedic clinic availability."],
  ["account", "Demo visitor 08", "visitor08@demo.swasthya.example", "General", "I need help finding the patient account sign-in page."],
  ["accessibility", "Demo visitor 09", "visitor09@demo.swasthya.example", "General", "Does the clinic offer assistance for visitors who need accessibility support?"],
  ["contact", "Demo visitor 10", "visitor10@demo.swasthya.example", "General", "Please confirm the best way to contact the clinic team."],
];

const newsletterEmails = Array.from({ length: 10 }, (_, index) => `subscriber${String(index + 1).padStart(2, "0")}@demo.swasthya.example`);
const slotLabel = "10:00 AM";

function dayDate(dayOfWeek, direction) {
  const date = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + direction);
  while (date.getUTCDay() !== dayOfWeek) date.setUTCDate(date.getUTCDate() + direction);
  return date;
}

try {
  await client.connect();
  const patient = await db.collection("users").findOne({ email: "portfolio.test.20261226@example.com", role: "patient", active: { $ne: false } }, { projection: { _id: 1 } });
  if (!patient) throw new Error("The synthetic portfolio test patient is missing or inactive. No patient account will be created by this seed.");

  const admin = await db.collection("users").findOne({ role: "admin", active: { $ne: false } }, { projection: { _id: 1, clinicId: 1 } });
  let clinic = admin?.clinicId ? await db.collection("clinics").findOne({ _id: admin.clinicId, active: { $ne: false } }) : null;
  clinic ||= await db.collection("clinics").findOne({ demoSeedKey: "swasthya-demo-v1" });
  clinic ||= await db.collection("clinics").findOne({ active: { $ne: false } });
  if (!clinic) {
    clinic = { _id: new ObjectId(), name: "Swasthya Demo Clinic", timezone: "Asia/Kathmandu", currency: "NPR", active: true, isDemo: true, demoSeedKey: "swasthya-demo-v1", createdAt: now, updatedAt: now };
    await db.collection("clinics").insertOne(clinic);
  }

  const profileBySlug = new Map();
  for (const doctor of doctors) {
    const email = `doctor.${doctor.slug}@demo.swasthya.example`;
    const salt = randomBytes(16).toString("hex");
    const passwordHash = scryptSync(randomBytes(32).toString("base64url"), salt, 64).toString("hex");
    await db.collection("users").updateOne(
      { email },
      { $set: { name: doctor.name, role: "doctor", clinicId: clinic._id, active: true, isDemo: true, updatedAt: now }, $setOnInsert: { email, passwordSalt: salt, passwordHash, createdAt: now } },
      { upsert: true },
    );
    const user = await db.collection("users").findOne({ email }, { projection: { _id: 1 } });
    const schedule = doctor.days.map((dayOfWeek) => ({ dayOfWeek, startTime: "09:00", endTime: "16:00", slotMinutes: 30 }));
    await db.collection("doctorProfiles").updateOne(
      { userId: user._id },
      { $set: { clinicId: clinic._id, specialization: doctor.specialization, experience: doctor.experience, fees: doctor.fees, availability: schedule, isApproved: "approved", active: true, isDemo: true, updatedAt: now }, $setOnInsert: { userId: user._id, createdAt: now } },
      { upsert: true },
    );
    const profile = await db.collection("doctorProfiles").findOne({ userId: user._id }, { projection: { _id: 1 } });
    profileBySlug.set(doctor.slug, { ...doctor, userId: user._id, profileId: profile._id });
  }

  const appointmentStatuses = ["completed", "confirmed"];
  for (const [index, doctor] of doctors.entries()) {
    const profile = profileBySlug.get(doctor.slug);
    for (const kind of ["past", "upcoming"]) {
      const date = dayDate(doctor.days[index % doctor.days.length], kind === "past" ? -1 : 1);
      const status = kind === "past" ? appointmentStatuses[0] : (index % 2 ? "pending" : appointmentStatuses[1]);
      const key = `appointment-${doctor.slug}-${kind}`;
      const fees = profile.fees;
      const slotKey = `${profile.profileId}:${date.toISOString().slice(0, 10)}:${slotLabel}`;
      await db.collection("appointments").updateOne(
        { demoSeedKey: key },
        { $set: { patientId: patient._id, doctorId: profile.profileId, clinicId: clinic._id, date, timeSlot: slotLabel, fees, notes: `Fictional portfolio demo ${kind} appointment. No clinical details.`, status, slotKey, isDemo: true, updatedAt: now }, $setOnInsert: { demoSeedKey: key, createdAt: now } },
        { upsert: true },
      );
    }
  }

  const contentSeeds = [
    ...departments.map(([slug, title, description]) => ({ collection: "departments", key: `department-${slug}`, title, description, image: "" })),
    ...services.map(([slug, title, description, features]) => ({ collection: "services", key: `service-${slug}`, title, description, features, layoutType: "card" })),
    ...feedback.map(([slug, title, description]) => ({ collection: "feedbackStories", key: `story-${slug}`, title, description, name: "Demo visitor", role: "Fictional demo story", rating: 5 })),
  ];
  for (const item of contentSeeds) {
    const { collection, key, ...content } = item;
    await db.collection(collection).updateOne({ demoSeedKey: key }, { $set: { ...content, active: true, demoSeedKey: key, isDemo: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  }

  for (const [slug, name, email, department, message] of contacts) {
    await db.collection("contactMessages").updateOne(
      { demoSeedKey: `contact-${slug}` },
      { $set: { name, email, department, message: `[FICTIONAL DEMO] ${message}`, status: "new", isDemo: true, updatedAt: now }, $setOnInsert: { demoSeedKey: `contact-${slug}`, createdAt: now } },
      { upsert: true },
    );
  }

  for (const email of newsletterEmails) {
    await db.collection("newsletters").updateOne(
      { demoSeedKey: `newsletter-${email}` },
      { $set: { email, subscribed: true, consentAt: now, source: "fictional-demo-seed", isDemo: true, updatedAt: now }, $setOnInsert: { demoSeedKey: `newsletter-${email}`, createdAt: now } },
      { upsert: true },
    );
  }

  const recipients = [admin?._id, ...[...profileBySlug.values()].map((doctor) => doctor.userId)].filter(Boolean);
  for (let index = 0; index < 10; index += 1) {
    const recipientId = recipients[index % recipients.length];
    await db.collection("notifications").updateOne(
      { demoSeedKey: `notification-${String(index + 1).padStart(2, "0")}` },
      { $set: { recipientId, type: index % 2 ? "clinic" : "appointment", title: `Demo notification ${index + 1}`, body: "Fictional seeded notification for portfolio review.", resourceId: null, readAt: null, isDemo: true, updatedAt: now }, $setOnInsert: { demoSeedKey: `notification-${String(index + 1).padStart(2, "0")}`, createdAt: now } },
      { upsert: true },
    );
  }

  const summary = {};
  for (const collection of ["doctorProfiles", "appointments", "departments", "services", "feedbackStories", "contactMessages", "newsletters", "notifications"]) {
    summary[collection] = await db.collection(collection).countDocuments({ isDemo: true });
  }
  console.log(`Demo seed ready in database "${process.env.MONGODB_DB || "swasthya"}": ${JSON.stringify(summary)}.`);
  console.log("Seed data is fictional. No patient/admin accounts or medical records were created. Demo appointments link only to the existing synthetic portfolio patient.");
} catch (error) {
  console.error(`Demo seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await client.close().catch(() => {});
}
