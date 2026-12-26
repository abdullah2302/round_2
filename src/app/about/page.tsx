export const metadata = { title: "About | Uni Portal" };
import Link from "next/link";

const values = [
  ["Clarity", "Every application has a visible status and a clear next step."],
  ["Trust", "Role-based access protects the applications and records people can see."],
  ["Collaboration", "Students, agents and universities work together from the same platform."],
];

export default function About() {
  return (
    <div className="space-y-14">
      <article className="panel space-y-5">
        <p className="font-semibold text-brand">ABOUT UNI PORTAL</p>
        <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">Making university applications easier to manage</h1>
        <p className="max-w-3xl text-lg text-ink/70">Uni Portal brings students, education agents and universities into one organized application workflow.</p>
      </article>

      <section className="grid gap-6 md:grid-cols-2">
        <article className="panel">
          <h2 className="mb-3 text-2xl font-bold">Our mission</h2>
          <p className="leading-7 text-ink/70">We help applicants move confidently from student-agent connection to university review. Our goal is to reduce scattered documents, unclear communication and avoidable delays.</p>
        </article>
        <article className="panel">
          <h2 className="mb-3 text-2xl font-bold">How it works</h2>
          <p className="leading-7 text-ink/70">A student hires an agent, the agent submits the student profile to a university, and the university reviews and updates the application status.</p>
        </article>
      </section>

      <section>
        <h2 className="mb-6 text-3xl font-bold">What we value</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {values.map(([title, text]) => (
            <article key={title} className="rounded-2xl border border-brand/15 bg-white p-6">
              <h3 className="mb-2 text-xl font-bold">{title}</h3>
              <p className="text-ink/70">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-brand px-6 py-10 text-center text-white sm:px-10">
        <h2 className="text-3xl font-bold">Start with Uni Portal</h2>
        <p className="mt-3 text-white/75">Bring your application process into one accessible workspace.</p>
        <Link href="/login" className="mt-6 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-ink">Go to login</Link>
      </section>
    </div>
  );
}
