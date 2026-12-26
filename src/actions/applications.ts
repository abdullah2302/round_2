"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Status } from "@prisma/client";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { PDF, PHOTO, upload } from "@/lib/files";
import { fail, text } from "@/lib/form";
import { requireProfile } from "@/lib/supabase";

const name = z.string().trim().regex(/^[\p{L} .'-]{2,40}$/u, "Enter 2 to 40 letters");
const schema = z.object({
  studentId: z.string().uuid("Select a student"),
  universityId: z.string().uuid("Select a university"),
  firstName: name,
  lastName: name,
  phone: z.string().trim().regex(/^\+?[0-9 -]{10,16}$/, "Enter a valid phone number"),
});
export type State = { errors?: Record<string, string[] | undefined>; message?: string };

export async function submitApplication(_: State, f: FormData): Promise<State> {
  const me = await requireProfile();
  if (me.role !== "AGENT") return { message: "Only agents can submit forms" };
  const parsed = schema.safeParse(Object.fromEntries(f));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  const { studentId, ...data } = parsed.data;
  const student = await db.profile.findFirst({ where: { id: studentId, role: "STUDENT", agentId: me.id } });
  const uni = await db.profile.findFirst({ where: { id: data.universityId, role: "UNIVERSITY" } });
  if (!student || !uni) return { message: "Invalid student or university" };
  const duplicate = "This student has already applied to this university";
  if (await db.application.findFirst({ where: { email: student.email, universityId: uni.id } })) return { message: duplicate };
  try {
    const photoPath = await upload(f.get("photo") as File, me.id, PHOTO, 2);
    await db.application.create({ data: { ...data, email: student.email, agentId: me.id, photoPath } });
  } catch (e) {
    return { message: (e as { code?: string }).code === "P2002" ? duplicate : "Upload or save failed. Check your files." };
  }
  revalidatePath("/dashboard");
  return fail("/dashboard", "Form submitted");
}

export async function reviewApplication(f: FormData) {
  const me = await requireProfile();
  const id = text(f, "id");
  const status = text(f, "status") as Status;
  const comment = text(f, "comment").slice(0, 500);
  if (!(status in Status)) fail(`/dashboard/${id}`, "Invalid status");
  if (status === "REJECTED" && !comment) fail(`/dashboard/${id}`, "Write a reason for rejection");
  const app = await db.application.findFirst({ where: { id, universityId: me.id }, include: { agent: true } });
  if (!app) fail("/dashboard", "Not allowed");
  await db.application.update({ where: { id }, data: { status, comment: comment || null } });
  await sendEmail([app!.email, app!.agent.email], `Application ${status.toLowerCase()}`, comment || `Status: ${status}`);
  revalidatePath("/dashboard", "layout");
}

export async function resendDocument(f: FormData) {
  const me = await requireProfile();
  const id = text(f, "id");
  const app = await db.application.findFirst({ where: { id, agentId: me.id } });
  if (!app || !(await db.profile.findFirst({ where: { email: app.email, agentId: me.id } }))) fail("/dashboard", "Not allowed");
  const field = text(f, "field") === "idCardPath" ? "idCardPath" : "transcriptPath";
  const path = await upload(f.get("file") as File, me.id, PDF, 1);
  await db.application.update({ where: { id }, data: { [field]: path, status: "PENDING" } });
  revalidatePath("/dashboard", "layout");
}
