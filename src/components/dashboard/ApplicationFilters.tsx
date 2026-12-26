"use client";

import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import type { Role } from "@prisma/client";
import Link from "next/link";

type Props = {
  role: Role;
  params: Record<string, string | undefined>;
  senders: { id: string; name: string }[];
};

export default function ApplicationFilters({ role, params, senders }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { q = "", status = "", agent = "", from = "" } = params;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = new URLSearchParams();
    for (const key of ["q", "status", "agent", "from"]) {
      const value = String(formData.get(key) ?? "").trim();
      if (value) query.set(key, value);
    }
    const search = query.toString();
    startTransition(() => router.push(search ? `/dashboard?${search}` : "/dashboard", { scroll: false }));
  }

  return (
    <form key={`${q}${status}${agent}${from}`} onSubmit={applyFilters} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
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
        <button type="submit" disabled={pending} className="w-full disabled:opacity-50">
          {pending ? "Filtering..." : "Filter"}
        </button>
        {(q || status || agent || from) && <Link href="/dashboard" scroll={false} className="rounded-lg border border-brand/25 px-4 py-2.5 text-center font-semibold">Clear</Link>}
      </div>
    </form>
  );
}
