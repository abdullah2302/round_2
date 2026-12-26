"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Status } from "@prisma/client";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { PDF, PHOTO, upload } from "@/lib/files";
import { fail, text } from "@/lib/form";
import { requireProfile, storage } from "@/lib/supabase";

const name = z.string().trim().regex(/^[\p{L} .'-]{2,40}$/u, "Enter 2 to 40 letters");
const schema = z.object({
  studentId: z.string().uuid("Select a student"),
  universityId: z.string().uuid("Select a university"),
  firstName: name,
  lastName: name,
  phone: z.string().trim().regex(/^\+?[0-9 -]{10,16}$/, "Enter a valid phone number"),
});
const editSchema = z.object({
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
    await db.$transaction(async (tx) => {
      const app = await tx.application.create({
        data: { ...data, email: student.email, agentId: me.id, photoPath },
      });
      await tx.notification.createMany({
        data: [
          {
            recipientId: student.id,
            title: "Application submitted",
            message: `Your application to ${uni.name} has been submitted by ${me.name}.`,
            href: `/dashboard/${app.id}`,
          },
          {
            recipientId: uni.id,
            title: "New application received",
            message: `${data.firstName} ${data.lastName}'s application was submitted by ${me.name}.`,
            href: `/dashboard/${app.id}`,
          },
        ],
      });
    });
  } catch (e) {
    return { message: (e as { code?: string }).code === "P2002" ? duplicate : "Upload or save failed. Check your files." };
  }
  revalidatePath("/dashboard");
  return fail("/dashboard", "Form submitted");
}

export async function updateApplication(f: FormData) {
  const me = await requireProfile();
  if (me.role !== "AGENT") fail("/dashboard", "Only agents can edit applications");
  const parsedId = z.string().uuid().safeParse(text(f, "id"));
  if (!parsedId.success) fail("/dashboard", "Invalid application");
  const id = parsedId.data;
  const parsed = editSchema.safeParse({
    firstName: f.get("firstName"),
    lastName: f.get("lastName"),
    phone: f.get("phone"),
  });
  if (!parsed.success) fail(`/dashboard/${id}`, "Enter valid applicant details");
  const app = await db.application.findFirst({
    where: { id, agentId: me.id, status: "PENDING" },
    select: { email: true },
  });
  if (!app || !(await db.profile.findFirst({ where: { email: app.email, agentId: me.id, role: "STUDENT" } }))) {
    fail("/dashboard", "Only your pending applications can be edited");
  }
  const updated = await db.application.updateMany({
    where: { id, agentId: me.id, status: "PENDING" },
    data: parsed.data,
  });
  if (!updated.count) fail(`/dashboard/${id}`, "This application is no longer pending");
  revalidatePath("/dashboard", "layout");
  fail(`/dashboard/${id}`, "Application updated");
}

export async function deletePendingApplication(f: FormData) {
  const me = await requireProfile();
  if (me.role !== "AGENT") fail("/dashboard", "Only agents can delete applications");
  const parsedId = z.string().uuid().safeParse(text(f, "id"));
  if (!parsedId.success) fail("/dashboard", "Invalid application");
  const id = parsedId.data;
  const app = await db.application.findFirst({
    where: { id, agentId: me.id, status: "PENDING" },
    select: { id: true, email: true, photoPath: true },
  });
  if (!app || !(await db.profile.findFirst({ where: { email: app.email, agentId: me.id, role: "STUDENT" } }))) {
    fail("/dashboard", "Only your pending applications can be deleted");
  }
  const deleted = await db.$transaction(async (tx) => {
    const result = await tx.application.deleteMany({
      where: { id, agentId: me.id, status: "PENDING" },
    });
    if (!result.count) return false;
    await tx.notification.updateMany({
      where: { href: `/dashboard/${id}` },
      data: { href: null },
    });
    return true;
  });
  if (!deleted) fail(`/dashboard/${id}`, "This application is no longer pending");
  revalidatePath("/dashboard", "layout");
  const { error } = await storage().remove([app.photoPath]);
  if (error) {
    console.error("Application was deleted, but its photo could not be removed", error);
    fail("/dashboard", "Application deleted, but its photo could not be removed");
  }
  fail("/dashboard", "Application deleted");
}

export async function reviewApplication(f: FormData) {
  const me = await requireProfile();
  const id = text(f, "id");
  const status = text(f, "status") as Status;
  const comment = text(f, "comment").slice(0, 500);
  if (!(status in Status)) fail(`/dashboard/${id}`, "Invalid status");
  if (status === "REJECTED" && !comment) fail(`/dashboard/${id}`, "Write a reason for rejection");
  const app = await db.application.findFirst({ where: { id, universityId: me.id }, include: { agent: true, university: true } });
  if (!app) fail("/dashboard", "Not allowed");
  const student = await db.profile.findUnique({ where: { email: app!.email } });
  const recipients = [...new Set([student?.role === "STUDENT" ? student.id : null, app!.agentId].filter((id): id is string => id !== null))];
  await db.$transaction(async (tx) => {
    await tx.application.update({ where: { id }, data: { status, comment: comment || null } });
    await tx.notification.createMany({
      data: recipients.map((recipientId) => ({
        recipientId,
        title: `Application ${status.toLowerCase()}`,
        message: comment || `The university updated your application to ${status.toLowerCase()}.`,
        href: `/dashboard/${id}`,
      })),
    });
  });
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
