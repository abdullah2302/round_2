import AgentPicker from "@/components/dashboard/AgentPicker";
import ApplicationForm from "@/components/dashboard/ApplicationForm";
import ApplicationList from "@/components/dashboard/ApplicationList";
import { Prisma, Status } from "@prisma/client";
import { answerRequest } from "@/actions/students";
import SubmitButton from "@/components/SubmitButton";
import { db } from "@/lib/db";
import { requireProfile, storage } from "@/lib/supabase";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ [k: string]: string | undefined }> }) {
  const me = await requireProfile();
  const sp = await searchParams;
  const { msg, q = "", status, agent, from } = sp;
  const page = Math.max(1, Number(sp.page) || 1);
  const students = me.role === "AGENT" ? await db.profile.findMany({ where: { role: "STUDENT", agentId: me.id } }) : [];
  // Agents only see students who currently have them hired
  const where =
    me.role === "AGENT" ? { agentId: me.id, email: { in: students.map((s) => s.email) } }
    : me.role === "UNIVERSITY" ? { universityId: me.id }
    : { email: me.email };
  const filtered: Prisma.ApplicationWhereInput = {
    AND: [
      where,
      { OR: ["firstName", "lastName", "email"].map((k) => ({ [k]: { contains: q, mode: "insensitive" as const } })) },
      status && status in Status ? { status: status as Status } : {},
      me.role === "UNIVERSITY" && agent ? { agentId: agent } : {},
      from && !isNaN(Date.parse(from)) ? { createdAt: { gte: new Date(from) } } : {},
    ],
  };
  const total = await db.application.count({ where: filtered });
  const apps = await db.application.findMany({
    where: filtered, include: { agent: true, university: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * 6, take: 6,
  });
  const counts = await db.application.groupBy({ by: ["status"], where, _count: true });
  const count = (x: Status) => counts.find((c) => c.status === x)?._count ?? 0;
  const requests = me.role === "AGENT" ? await db.profile.findMany({ where: { pendingAgentId: me.id } }) : [];
  const senders = me.role === "UNIVERSITY" ? await db.profile.findMany({ where: { sent: { some: { universityId: me.id } } } }) : [];
  const unis = me.role === "AGENT" ? await db.profile.findMany({ where: { role: "UNIVERSITY" } }) : [];
  const agents = me.role === "STUDENT" ? await db.profile.findMany({ where: { role: "AGENT" } }) : [];
  const signed = apps.length ? (await storage().createSignedUrls(apps.map((a) => a.photoPath), 300)).data : [];

  return (
    <>
      <header className="mb-6 rounded-2xl bg-brand p-5 text-white">
        <h1 className="text-2xl font-bold">{me.name}</h1>
        <p className="capitalize text-white/75">{me.role.toLowerCase()} portal</p>
      </header>
      {msg && <p role="status" className="note">{msg}</p>}
      <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Total", count("PENDING") + count("ACCEPTED") + count("REJECTED")], ["Pending", count("PENDING")], ["Accepted", count("ACCEPTED")], ["Rejected", count("REJECTED")]].map(([k, v]) => (
          <div key={k} className="panel min-w-0 p-3 sm:p-5"><dt className="text-sm sm:text-base">{k}</dt><dd className="text-2xl font-bold sm:text-3xl">{v}</dd></div>
        ))}
      </dl>
      {me.role === "STUDENT" && me.pendingAgentId && <p className="note">Your request is waiting for the agent.</p>}
      {requests.map((r) => (
        <form key={r.id} action={answerRequest} className="panel mb-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <input type="hidden" name="studentId" value={r.id} />
          <p className="break-words sm:mr-auto">{r.name} ({r.email}) wants to hire you</p>
          <SubmitButton name="answer" value="accept">Accept</SubmitButton>
          <SubmitButton name="answer" value="reject">Reject</SubmitButton>
        </form>
      ))}
      {me.role === "STUDENT" && <AgentPicker me={me} agents={agents} />}
      {me.role === "AGENT" && (
        <>
          <section className="panel mb-6">
            <h2 className="mb-2 text-xl font-semibold">My students ({students.length})</h2>
            {students.length === 0 && <p>No student has hired you yet.</p>}
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((s) => <li key={s.id} className="break-words"><b>{s.name}</b><br />{s.email}</li>)}
            </ul>
          </section>
          {students.length > 0 && <ApplicationForm key={counts.reduce((n, c) => n + c._count, 0)} students={students} unis={unis} />}
        </>
      )}
      <ApplicationList apps={apps} signed={signed} role={me.role} params={sp} page={page} pages={Math.ceil(total / 6)} senders={senders} />
    </>
  );
}
