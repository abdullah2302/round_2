import Link from "next/link";
import { signup } from "@/actions/auth";

export const metadata = { title: "Sign up | Uni Portal" };

export default async function Signup({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  return (
    <div className="grid overflow-hidden rounded-3xl border border-brand/15 bg-white md:grid-cols-2">
      <section className="bg-brand p-6 text-white sm:p-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/70">Join Uni Portal</p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Start your application journey</h1>
        <p className="mt-3 text-white/80">Create an account as a student or education agent to connect and manage university applications.</p>
        <div className="mt-8 h-1.5 w-20 rounded bg-accent" />
      </section>
      <section className="p-6 sm:p-8">
        {msg && <p role="alert" className="note">{msg}</p>}
        <form action={signup} className="space-y-3">
          <h2 className="text-xl font-semibold">Create your account</h2>
          <label className="block text-sm font-medium">
            Name
            <input name="name" autoComplete="name" minLength={2} maxLength={80} required className="mt-1" />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input name="email" type="email" autoComplete="email" required className="mt-1" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input name="password" type="password" autoComplete="new-password" minLength={6} required className="mt-1" />
          </label>
          <label className="block text-sm font-medium">
            Account type
            <select name="role" aria-label="Account type" className="mt-1">
              <option value="STUDENT">Student</option>
              <option value="AGENT">Education agent</option>
            </select>
          </label>
          <button className="w-full">Create account</button>
        </form>
        <p className="mt-6 text-sm text-ink/70">
          Already have an account? <Link href="/login" className="font-semibold text-brand underline">Log in</Link>
        </p>
      </section>
    </div>
  );
}
