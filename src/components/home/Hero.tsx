import Link from "next/link";
const path = ["Student hires an agent", "Agent submits the profile", "University reviews it"];

export default function Hero() {
  return (
    <section className="grid items-center gap-10 rounded-3xl bg-brand px-6 py-16 text-white sm:px-12 lg:grid-cols-2 lg:py-24">
      <div className="rise">
        <h1 className="text-4xl font-bold sm:text-6xl">Your university application, handled by your agent</h1>
        <p className="mt-5 max-w-lg text-lg text-white/80">One portal for students, agents and universities.</p>
        <Link href="/login" className="mt-8 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-ink">Get started</Link>
      </div>
      <ol className="space-y-4">
        {path.map((step, i) => (
          <li key={step} className="rise rounded-2xl bg-white p-5 text-lg font-semibold text-ink" style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
            <span className="pulse mr-3 inline-block h-3 w-3 rounded-full bg-accent" style={{ animationDelay: `${i * 0.6}s` }} />
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}
