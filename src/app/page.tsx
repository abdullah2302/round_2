import Hero from "@/components/home/Hero";
import Link from "next/link";

const roles = [
  {
    title: "Students",
    text: "Choose an agent, manage your profile and follow every application decision in one place.",
  },
  {
    title: "Agents",
    text: "Organize students, submit applications and keep university communication easy to track.",
  },
  {
    title: "Universities",
    text: "Review complete submissions, update statuses and give clear feedback to applicants.",
  },
];

const benefits = [
  ["One clear workspace", "Keep forms, students and application progress organized."],
  ["Role-based access", "Each person sees the information and actions relevant to their role."],
  ["Faster updates", "Status changes and feedback stay visible to everyone involved."],
];

export default function Home() {
  return (
    <div className="space-y-16 sm:space-y-20">
      <Hero />

      <section>
        <div className="mb-6 text-center">
          <p className="mb-2 font-semibold text-brand">WHY UNI PORTAL</p>
          <h2 className="text-3xl font-bold sm:text-4xl">A simpler application journey</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {benefits.map(([title, text]) => (
            <article key={title} className="panel">
              <h3 className="mb-2 text-xl font-bold">{title}</h3>
              <p className="text-ink/70">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-brand/15 bg-white p-6 sm:p-10">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 font-semibold text-brand">BUILT FOR EVERYONE</p>
          <h2 className="text-3xl font-bold sm:text-4xl">One portal, three connected roles</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {roles.map((role, index) => (
            <article key={role.title} className="rounded-2xl bg-paper p-6">
              <span className="mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-brand font-bold text-white">{index + 1}</span>
              <h3 className="mb-2 text-xl font-bold">{role.title}</h3>
              <p className="text-ink/70">{role.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-accent px-6 py-12 text-center text-ink sm:px-10">
        <h2 className="text-3xl font-bold">Ready to begin?</h2>
        <p className="mx-auto mt-3 max-w-xl text-ink/75">Create a secure account and connect students, agents and universities in a simple application workflow.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/login" className="rounded-lg bg-brand px-6 py-3 font-semibold text-white">Get started</Link>
          <Link href="/about" className="rounded-lg border border-ink/20 bg-white px-6 py-3 font-semibold">Learn about us</Link>
        </div>
      </section>
    </div>
  );
}
