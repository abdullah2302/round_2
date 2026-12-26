import Review from "@/components/dashboard/Review";
import ApplicationEditor from "@/components/dashboard/ApplicationEditor";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireProfile, storage } from "@/lib/supabase";

export default async function Detail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> }) {
  const me = await requireProfile();
  const [{ id }, { msg }] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const a = await db.application.findUnique({ where: { id }, include: { agent: true, university: true } });
  const allowed = a && ((a.agentId === me.id && !!(await db.profile.findFirst({ where: { email: a.email, agentId: me.id } }))) || a.universityId === me.id || (me.role === "STUDENT" && a.email === me.email));
  if (!a || !allowed) notFound();
  const { data } = await storage().createSignedUrl(a.photoPath, 300);

  return (
    <>
      <Link href="/dashboard" className="font-semibold text-brand underline">Back to forms</Link>
      {msg && <p role="status" className="note mt-4">{msg}</p>}
      <article className="panel mt-4 flex min-w-0 flex-col gap-5 sm:flex-row sm:gap-6">
        {data && <img src={data.signedUrl} alt="Student" className="h-40 w-40 self-center rounded-2xl object-cover sm:h-48 sm:w-48 sm:self-start" />}
        <div className="min-w-0 flex-1">
          <h1 className="mb-4 text-3xl font-bold">{a.firstName} {a.lastName}</h1>
          <dl className="grid gap-x-6 gap-y-2 break-words sm:grid-cols-[auto_1fr]">
            {[["Email", a.email], ["Phone", a.phone], ["University", a.university.name], ["Agent", `${a.agent.name} (${a.agent.email})`], ["Submitted", a.createdAt.toLocaleDateString("en-GB")]].map(([k, v]) => (
              <div key={k} className="contents"><dt className="text-ink/60">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
        </div>
      </article>
      {me.role === "AGENT" && a.agentId === me.id && a.status === "PENDING" && <ApplicationEditor app={a} />}
      <Review app={a} role={me.role} docs={(await storage().createSignedUrls([a.transcriptPath, a.idCardPath].filter((x): x is string => !!x), 300)).data ?? []} />
    </>
  );
}
