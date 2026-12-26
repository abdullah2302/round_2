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
  await db.profile.update({ where: { id: me.id }, data: { pendingAgentId: agent!.id } });
  revalidatePath("/dashboard");
  fail("/dashboard", "Request sent to the agent");
}

export async function answerRequest(f: FormData) {
  const me = await requireProfile();
  const accept = text(f, "answer") === "accept";
  await db.profile.updateMany({
    where: { id: text(f, "studentId"), pendingAgentId: me.id },
    data: accept ? { agentId: me.id, pendingAgentId: null } : { pendingAgentId: null },
  });
  revalidatePath("/dashboard");
}
