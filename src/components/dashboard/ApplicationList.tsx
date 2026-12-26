import Link from "next/link";
import type { Prisma, Role } from "@prisma/client";

type App = Prisma.ApplicationGetPayload<{ include: { agent: true; university: true } }>;
type Props = { apps: App[]; signed: { signedUrl: string | null }[] | null; role: Role; params: Record<string, string | undefined>; page: number; pages: number; senders: { id: string; name: string }[]; title: string; emptyMessage: string };

export default function ApplicationList({ apps, signed, role, params, page, pages, senders, title, emptyMessage }: Props) {
  const { q = "", status = "", agent = "", from = "" } = params;
  const link = (n: number) => ({ query: { q, status, agent, from, page: n } });
  return (
    <section>
      <div className="panel mb-4">
        <h2 className="mb-3 text-xl font-semibold">{title}</h2>
        <form key={`${q}${status}${agent}${from}`} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-sm font-medium" htmlFor="application-search">Search</label>
            <input id="application-search" name="q" defaultValue={q} placeholder="Name or email" aria-label="Search" />
          </div>
          <div className="lg:col-span-2">
            <label className="mb-1 block text-sm font-medium" htmlFor="application-status">Status</label>
            <select id="application-status" name="status" defaultValue={status} aria-label="Status">
              <option value="">All statuses</option><option>PENDING</option><option>ACCEPTED</option><option>REJECTED</option>
            </select>
          </div>
          {role === "UNIVERSITY" && (
            <div className="lg:col-span-3">
              <label className="mb-1 block text-sm font-medium" htmlFor="application-agent">Agent</label>
              <select id="application-agent" name="agent" defaultValue={agent} aria-label="Agent">
                <option value="">All agents</option>
                {senders.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </div>
          )}
          <div className={role === "UNIVERSITY" ? "lg:col-span-2" : "lg:col-span-3"}>
            <label className="mb-1 block text-sm font-medium" htmlFor="application-from">Submitted from</label>
            <input id="application-from" name="from" type="date" defaultValue={from} aria-label="Submitted from" />
          </div>
          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2">
            <button className="w-full">Filter</button>
            {(q || status || agent || from) && <Link href="/dashboard" className="rounded-lg border border-brand/25 px-4 py-2.5 text-center font-semibold">Clear</Link>}
          </div>
        </form>
      </div>
      {apps.length === 0 && <p className="panel">{emptyMessage}</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {apps.map((a, i) => (
          <li key={a.id} className="min-w-0">
            <Link href={`/dashboard/${a.id}`} className="panel flex min-w-0 items-center gap-3 p-4 hover:border-brand sm:gap-4 sm:p-5">
              <img src={signed?.[i]?.signedUrl ?? undefined} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover sm:h-16 sm:w-16" />
              <span className="min-w-0 flex-1">
                <b className="block truncate text-lg">{a.firstName} {a.lastName}</b>
                <span className="block truncate text-sm text-ink/70">
                  {role === "UNIVERSITY" ? `Agent: ${a.agent.name}` : a.university.name}
                </span>
                <span className="block text-sm text-ink/50">{a.createdAt.toLocaleDateString("en-GB")}, {a.status}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav className="mt-4 flex gap-4">
          {page > 1 && <Link href={link(page - 1)}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={link(page + 1)}>Next</Link>}
        </nav>
      )}
    </section>
  );
}
