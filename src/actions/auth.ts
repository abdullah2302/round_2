"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { fail, text } from "@/lib/form";
import { supabase } from "@/lib/supabase";

export async function signup(f: FormData) {
  const email = text(f, "email").toLowerCase();
  const name = text(f, "name");
  // University accounts cannot be created from public signup
  const role = text(f, "role") === "AGENT" ? "AGENT" : "STUDENT";
  if (!name) fail("/signup", "Enter your name");
  const { data, error } = await (await supabase()).auth.signUp({ email, password: text(f, "password") });
  if (error || !data.user?.identities?.length) fail("/signup", error?.message ?? "This email is already registered");
  await db.profile.create({ data: { id: data.user!.id, email, name, role } });
  if (!data.session) fail("/login", "Confirm your email, then log in");
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function login(f: FormData) {
  const { error } = await (await supabase()).auth.signInWithPassword({ email: text(f, "email"), password: text(f, "password") });
  if (error) fail("/login", error.message);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout() {
  await (await supabase()).auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
