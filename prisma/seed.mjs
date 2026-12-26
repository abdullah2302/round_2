import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";

const db = new PrismaClient();
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const password = process.env.SEED_PASSWORD || "Demo@12345";

async function user(email, name, role) {
  const found = await db.profile.findUnique({ where: { email } });
  if (found) return found;
  const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw new Error(`${email}: ${error.message}`);
  return db.profile.create({ data: { id: data.user.id, email, name, role } });
}

await sb.storage.createBucket("photos", { public: false }); // ignored if it already exists
const agent = await user("agent@demo.com", "Bilal Ahmed", "AGENT");
const uni = await user("university@demo.com", "Demo University", "UNIVERSITY");

const students = [
  ["Ayesha", "Khan", "student@demo.com"], ["Hamza", "Ali", "hamza@demo.com"],
  ["Fatima", "Noor", "fatima@demo.com"], ["Usman", "Tariq", "usman@demo.com"],
  ["Zainab", "Malik", "zainab@demo.com"], ["Saad", "Raza", "saad@demo.com"],
];
for (const [firstName, lastName, email] of students) {
  const student = await user(email, `${firstName} ${lastName}`, "STUDENT");
  await db.profile.update({ where: { id: student.id }, data: { agentId: agent.id } });
}
// Remove forms created by the earlier seed (your own submissions stay)
await db.application.deleteMany({ where: { photoPath: { contains: "/seed-" } } });
console.log("Seed done");
await db.$disconnect();
