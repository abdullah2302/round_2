import { login } from "@/actions/auth";
import Link from "next/link";

export default async function Login({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  return (
    <div className="grid overflow-hidden rounded-3xl border border-brand/15 bg-white md:grid-cols-2">
      <section className="bg-brand p-6 text-white sm:p-8">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Uni Portal</h1>
        <p className="mt-3 text-white/80">Students pick an agent, agents submit admission forms, universities review them in one place.</p>
        <div className="mt-8 h-1.5 w-20 rounded bg-accent" />
      </section>
      <section className="p-6 sm:p-8">
        {msg && <p role="status" className="note">{msg}</p>}
        <form action={login} className="space-y-3">
          <h2 className="text-xl font-semibold">Login</h2>
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password" required />
          <button className="w-full">Login</button>
        </form>
        <p className="mt-6 text-sm text-ink/70">
          Don’t have an account? <Link href="/signup" className="font-semibold text-brand underline">Sign up</Link>
        </p>
      </section>
    </div>
  );
}
