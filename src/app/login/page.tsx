import { login, signup } from "@/actions/auth";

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
        <details className="mt-6">
          <summary className="cursor-pointer font-semibold text-brand">Create a new account</summary>
          <form action={signup} className="mt-3 space-y-3">
            <input name="name" placeholder="Name" required />
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" placeholder="Password" minLength={6} required />
            <select name="role" aria-label="Role">
              <option value="STUDENT">Student</option>
              <option value="AGENT">Agent</option>
            </select>
            <button className="w-full">Sign up</button>
          </form>
        </details>
      </section>
    </div>
  );
}
