"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireProfile, storage, supabase } from "@/lib/supabase";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const fail = (path: string, msg: string): never => redirect(`${path}?msg=${encodeURIComponent(msg)}`);

export async function signup(f: FormData) {
  const email = text(f, "email").toLowerCase();
  const name = text(f, "name");
  // University accounts cannot be created from public signup
  const role = text(f, "role") === "AGENT" ? "AGENT" : "STUDENT";
  if (!name) fail("/login", "Enter your name");
  const { data, error } = await (await supabase()).auth.signUp({ email, password: text(f, "password") });
  if (error || !data.user?.identities?.length) fail("/login", error?.message ?? "This email is already registered");
  await db.profile.create({ data: { id: data.user!.id, email, name, role } });
  if (!data.session) fail("/login", "Confirm your email, then log in");
  redirect("/dashboard");
}

export async function login(f: FormData) {
  const { error } = await (await supabase()).auth.signInWithPassword({ email: text(f, "email"), password: text(f, "password") });
  if (error) fail("/login", error.message);
  redirect("/dashboard");
}

export async function logout() {
  await (await supabase()).auth.signOut();
  redirect("/login");
}

export async function submitApplication(f: FormData) {
  const me = await requireProfile();
  if (me.role !== "AGENT") fail("/dashboard", "Only agents can submit forms");
  const data = {
    firstName: text(f, "firstName"),
    lastName: text(f, "lastName"),
    studentId: text(f, "studentId"),
    phone: text(f, "phone"),
    universityId: text(f, "universityId"),
  };
  if (Object.values(data).some((v) => !v)) fail("/dashboard", "Fill in all fields");
  const uni = await db.profile.findFirst({ where: { id: data.universityId, role: "UNIVERSITY" } });
  if (!uni) fail("/dashboard", "Select a university");

  const { studentId, ...fields } = data;
  const student = await db.profile.findFirst({ where: { id: studentId, role: "STUDENT", agentId: me.id } });
  if (!student) fail("/dashboard", "This student has not selected you");

  const photo = f.get("photo") as File;
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[photo?.type];
  if (!ext || photo.size > 2 * 1024 * 1024) fail("/dashboard", "Photo must be JPG, PNG or WEBP, max 2MB");
  const photoPath = `${me.id}/${crypto.randomUUID()}.${ext}`;
  const { error } = await storage().upload(photoPath, photo, { contentType: photo.type });
  if (error) fail("/dashboard", error.message);

  await db.application.create({ data: { ...fields, email: student!.email, photoPath, agentId: me.id } });
  revalidatePath("/dashboard");
  fail("/dashboard", "Form submitted");
}

export async function chooseAgent(f: FormData) {
  const me = await requireProfile();
  if (me.role !== "STUDENT") fail("/dashboard", "Only students can select an agent");
  const agent = await db.profile.findFirst({ where: { id: text(f, "agentId"), role: "AGENT" } });
  if (!agent) fail("/dashboard", "Select an agent");
  await db.profile.update({ where: { id: me.id }, data: { agentId: agent!.id } });
  revalidatePath("/dashboard");
  fail("/dashboard", "Agent saved");
}
