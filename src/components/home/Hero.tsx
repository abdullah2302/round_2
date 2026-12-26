import Link from "next/link";
const path = ["Student hires an agent", "Agent submits the profile", "University reviews it"];

export default function Hero() {
  return (
    <section className="grid min-w-0 items-center gap-8 rounded-3xl bg-brand px-5 py-12 text-white sm:gap-10 sm:px-12 sm:py-16 lg:grid-cols-2 lg:py-24">
      <div className="rise min-w-0">
        <h1 className="text-3xl font-bold sm:text-5xl lg:text-6xl">Your university application, handled by your agent</h1>
        <p className="mt-5 max-w-lg text-lg text-white/80">One portal for students, agents and universities.</p>
        <Link href="/login" className="mt-8 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-ink">Get started</Link>
      </div>
      <ol className="min-w-0 space-y-3 sm:space-y-4">
        {path.map((step, i) => (
          <li key={step} className="rise rounded-2xl bg-white p-4 text-base font-semibold text-ink sm:p-5 sm:text-lg" style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
            <span className="pulse mr-3 inline-block h-3 w-3 rounded-full bg-accent" style={{ animationDelay: `${i * 0.6}s` }} />
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}
