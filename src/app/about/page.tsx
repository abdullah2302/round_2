export const metadata = { title: "About | Uni Portal" };
export default function About() {
  return (
    <article className="panel max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold">About Uni Portal</h1>
      <p>Uni Portal connects students, agents and universities. A student selects an agent, and that agent submits the student’s profile to a university.</p>
      <p>Each user sees only the applications that belong to them.</p>
      <p>Built with Next.js, TypeScript, Prisma, Supabase and Tailwind CSS.</p>
    </article>
  );
}
