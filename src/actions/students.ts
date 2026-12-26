"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { fail, text } from "@/lib/form";
import { requireProfile } from "@/lib/supabase";

export async function chooseAgent(f: FormData) {
  const me = await requireProfile();
  if (me.role !== "STUDENT") fail("/dashboard", "Only students can request an agent");
  const agent = await db.profile.findFirst({ where: { id: text(f, "agentId"), role: "AGENT" } });
  if (!agent) fail("/dashboard", "Select an agent");
  await db.$transaction(async (tx) => {
    await tx.profile.update({ where: { id: me.id }, data: { pendingAgentId: agent.id } });
    await tx.notification.create({
      data: {
        recipientId: agent.id,
        title: "New student request",
        message: `${me.name} has asked to work with you.`,
        href: "/dashboard",
      },
    });
  });
  revalidatePath("/dashboard");
  fail("/dashboard", "Request sent to the agent");
}

export async function withdrawAgentRequest() {
  const me = await requireProfile();
  if (me.role !== "STUDENT") fail("/dashboard", "Only students can withdraw agent requests");
  const result = await db.profile.updateMany({
    where: { id: me.id, pendingAgentId: { not: null } },
    data: { pendingAgentId: null },
  });
  if (!result.count) fail("/dashboard", "There is no pending agent request to withdraw");
  revalidatePath("/dashboard");
  fail("/dashboard", "Agent request withdrawn");
}

export async function answerRequest(f: FormData) {
  const me = await requireProfile();
  if (me.role !== "AGENT") fail("/dashboard", "Only agents can respond to student requests");
  const accept = text(f, "answer") === "accept";
  const studentId = text(f, "studentId");
  const student = await db.profile.findFirst({
    where: { id: studentId, role: "STUDENT", pendingAgentId: me.id },
  });
  if (!student) fail("/dashboard", "Student request not found");
  const updated = await db.$transaction(async (tx) => {
    const result = await tx.profile.updateMany({
      where: { id: student.id, pendingAgentId: me.id },
      data: accept ? { agentId: me.id, pendingAgentId: null } : { pendingAgentId: null },
    });
    if (!result.count) return false;
    await tx.notification.create({
      data: {
        recipientId: student.id,
        title: accept ? "Agent request accepted" : "Agent request declined",
        message: accept
          ? `${me.name} accepted your request. You can now work together on applications.`
          : `${me.name} declined your request. You can choose another agent.`,
        href: "/dashboard",
      },
    });
    return true;
  });
  if (!updated) fail("/dashboard", "Student request is no longer available");
  revalidatePath("/dashboard");
}
