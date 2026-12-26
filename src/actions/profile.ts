"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail, text } from "@/lib/form";
import { requireProfile } from "@/lib/supabase";

const nameSchema = z.string().trim().min(2, "Enter at least 2 characters").max(80, "Name must be 80 characters or fewer");

export async function updateProfile(f: FormData) {
  const me = await requireProfile();
  const parsed = nameSchema.safeParse(text(f, "name"));
  if (!parsed.success) fail("/dashboard", parsed.error.issues[0]?.message ?? "Enter a valid display name");
  await db.profile.update({ where: { id: me.id }, data: { name: parsed.data } });
  revalidatePath("/", "layout");
  fail("/dashboard", "Display name updated");
}
