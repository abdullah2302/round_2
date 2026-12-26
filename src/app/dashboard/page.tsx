import AgentPicker from "@/components/dashboard/AgentPicker";
import ApplicationForm from "@/components/dashboard/ApplicationForm";
import ApplicationList from "@/components/dashboard/ApplicationList";
import { Prisma, Status } from "@prisma/client";
import { answerRequest, withdrawAgentRequest } from "@/actions/students";
import SubmitButton from "@/components/SubmitButton";
import ProfileEditor from "@/components/dashboard/ProfileEditor";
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
  const allApplications = counts.reduce((sum, item) => sum + item._count, 0);
  const requests = me.role === "AGENT" ? await db.profile.findMany({ where: { pendingAgentId: me.id } }) : [];
  const senders = me.role === "UNIVERSITY" ? await db.profile.findMany({ where: { sent: { some: { universityId: me.id } } } }) : [];
  const unis = me.role === "AGENT" ? await db.profile.findMany({ where: { role: "UNIVERSITY" } }) : [];
  const agents = me.role === "STUDENT" ? await db.profile.findMany({ where: { role: "AGENT" } }) : [];
  const signed = apps.length ? (await storage().createSignedUrls(apps.map((a) => a.photoPath), 300)).data : [];
  const dashboardCopy = {
    STUDENT: {
      eyebrow: "Student dashboard",
      title: "Your application journey",
      description: "Choose an agent and follow your university applications from submission to decision.",
      applicationsTitle: "My applications",
      emptyMessage: "No applications yet. Your agent's submissions will appear here.",
    },
    AGENT: {
      eyebrow: "Agent workspace",
      title: "Manage your students",
      description: "Review student requests, submit applications and follow decisions from universities.",
      applicationsTitle: "Student applications",
      emptyMessage: "No applications yet. Submitted applications for your students will appear here.",
    },
    UNIVERSITY: {
      eyebrow: "Admissions dashboard",
      title: "Review applications",
      description: "See incoming student applications, review their status and respond to applicants.",
      applicationsTitle: "Applications to review",
      emptyMessage: "No applications received yet. New submissions will appear here.",
    },
  }[me.role];
  const stats = me.role === "STUDENT"
    ? [
        ["My applications", allApplications],
        ["Awaiting decision", count("PENDING")],
        ["Accepted", count("ACCEPTED")],
        ["Rejected", count("REJECTED")],
      ]
    : me.role === "AGENT"
      ? [
          ["My students", students.length],
          ["Applications sent", allApplications],
          ["Awaiting decision", count("PENDING")],
          ["Needs follow-up", count("REJECTED")],
        ]
      : [
          ["Applications received", allApplications],
          ["Awaiting review", count("PENDING")],
          ["Accepted", count("ACCEPTED")],
          ["Rejected", count("REJECTED")],
        ];

  return (
    <>
      <header className="mb-6 rounded-2xl bg-brand p-5 text-white sm:p-7">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-white/70">{dashboardCopy.eyebrow}</p>
        <h1 className="break-words text-2xl font-bold sm:text-3xl">{dashboardCopy.title}</h1>
        <p className="mt-2 break-words text-white/80">Welcome, {me.name}. {dashboardCopy.description}</p>
      </header>
      {msg && <p role="status" className="note">{msg}</p>}
      <ProfileEditor name={me.name} />
      <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="panel min-w-0 p-3 sm:p-5"><dt className="text-sm sm:text-base">{k}</dt><dd className="text-2xl font-bold sm:text-3xl">{v}</dd></div>
        ))}
      </dl>
      {me.role === "STUDENT" && (
        <section className="panel mb-6">
          <h2 className="mb-2 text-xl font-semibold">Your agent</h2>
          {me.agentId ? (
            <p className="mb-4 break-words text-ink/70">
              You are connected with {agents.find((a) => a.id === me.agentId)?.name ?? "your agent"}.
              {me.pendingAgentId && ` Your request to ${agents.find((a) => a.id === me.pendingAgentId)?.name ?? "a new agent"} is waiting for approval.`}
            </p>
          ) : me.pendingAgentId ? (
            <p className="mb-4 break-words text-ink/70">
              Your request to {agents.find((a) => a.id === me.pendingAgentId)?.name ?? "an agent"} is waiting for approval.
            </p>
          ) : (
            <p className="mb-4 text-ink/70">Choose an agent to help manage your university applications.</p>
          )}
          {agents.length > 0 && <AgentPicker me={me} agents={agents} />}
          {me.pendingAgentId && (
            <form action={withdrawAgentRequest}>
              <SubmitButton className="bg-white text-brand ring-1 ring-brand/25 hover:bg-paper">Withdraw pending request</SubmitButton>
            </form>
          )}
          {agents.length === 0 && <p>No agents are available yet.</p>}
        </section>
      )}
      {me.role === "AGENT" && (
        <section className="panel mb-6">
          <h2 className="mb-3 text-xl font-semibold">Student requests ({requests.length})</h2>
          {requests.length === 0 && <p className="text-ink/70">New requests from students will appear here.</p>}
          <div className="space-y-3">
            {requests.map((r) => (
              <form key={r.id} action={answerRequest} className="flex flex-col gap-3 rounded-xl border border-brand/15 p-4 sm:flex-row sm:flex-wrap sm:items-center">
                <input type="hidden" name="studentId" value={r.id} />
                <p className="break-words sm:mr-auto">{r.name} ({r.email}) wants to work with you.</p>
                <div className="flex gap-2">
                  <SubmitButton name="answer" value="accept">Accept</SubmitButton>
                  <SubmitButton name="answer" value="reject" className="bg-white text-brand ring-1 ring-brand/25 hover:bg-paper">Decline</SubmitButton>
                </div>
              </form>
            ))}
          </div>
        </section>
      )}
      {me.role === "AGENT" && (
        <>
          <section className="panel mb-6">
            <h2 className="mb-2 text-xl font-semibold">My students ({students.length})</h2>
            {students.length === 0 && <p className="text-ink/70">Accept a student request to start managing applications.</p>}
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((s) => <li key={s.id} className="break-words"><b>{s.name}</b><br />{s.email}</li>)}
            </ul>
          </section>
          {students.length > 0 && (
            <section>
              <h2 className="mb-2 text-xl font-semibold">Submit an application</h2>
              <p className="mb-3 text-ink/70">Choose one of your students and a university to get started.</p>
              <ApplicationForm key={allApplications} students={students} unis={unis} />
            </section>
          )}
        </>
      )}
      {me.role === "UNIVERSITY" && (
        <p className="mb-4 rounded-xl bg-brand/5 p-4 text-sm text-ink/70">
          Use the filters below to find submissions by status, date or agent. Open an application to review and update it.
        </p>
      )}
      <ApplicationList
        apps={apps}
        signed={signed}
        role={me.role}
        params={sp}
        page={page}
        pages={Math.ceil(total / 6)}
        senders={senders}
        title={dashboardCopy.applicationsTitle}
        emptyMessage={dashboardCopy.emptyMessage}
      />
    </>
  );
}
