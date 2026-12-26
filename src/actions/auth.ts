"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { fail, text } from "@/lib/form";
import { supabase } from "@/lib/supabase";

export async function signup(f: FormData) {
  const email = text(f, "email").toLowerCase();
  const name = text(f, "name");
  // University accounts cannot be created from public signup
  const role = text(f, "role") === "AGENT" ? "AGENT" : "STUDENT";
  if (!name) fail("/signup", "Enter your name");
  const existingEmail = await db.profile.findUnique({ where: { email }, select: { id: true } });
  if (existingEmail) fail("/signup", "This account already has a profile. Log in instead.");
  const { data, error } = await (await supabase()).auth.signUp({ email, password: text(f, "password") });
  if (error) fail("/signup", error.message);
  if (!data.user) fail("/signup", "Could not create your account");
  if (!data.user.identities?.length) fail("/signup", "This email is already registered. Log in instead.");
  const existingProfile = await db.profile.findUnique({ where: { id: data.user.id }, select: { id: true } });
  if (existingProfile) fail("/signup", "This account already has a profile. Log in instead.");
  try {
    await db.profile.create({ data: { id: data.user.id, email, name, role } });
  } catch (cause) {
    if (cause instanceof Prisma.PrismaClientKnownRequestError && cause.code === "P2002") {
      fail("/signup", "This account already has a profile. Log in instead.");
    }
    throw cause;
  }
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
