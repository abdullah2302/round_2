"use client";
import { startTransition, useActionState, useState } from "react";
import type { Profile } from "@prisma/client";
import { submitApplication } from "@/actions/applications";
import FileInput from "./FileInput";

export default function ApplicationForm({ students, unis }: { students: Profile[]; unis: Profile[] }) {
  const [state, action, pending] = useActionState(submitApplication, {});
  const [v, setV] = useState({ studentId: "", universityId: "", firstName: "", lastName: "", phone: "" });
  const bind = (k: keyof typeof v) => ({ name: k, value: v[k], required: true, onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }) });
  const err = (k: string) => state.errors?.[k] && <span className="text-sm text-red-700">{state.errors[k]![0]}</span>;

  return (
    <form className="panel mb-8 grid min-w-0 gap-3 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => action(data));
    }}>
      <div className="min-w-0">
        <select {...bind("studentId")} aria-label="Student" onChange={(e) => {
          const [firstName, ...rest] = students.find((s) => s.id === e.target.value)?.name.split(" ") ?? [""];
          setV({ ...v, studentId: e.target.value, firstName, lastName: rest.join(" ") });
        }}>
          <option value="" disabled>Select student</option>
          {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
        </select>
        {err("studentId")}
      </div>
      <div className="min-w-0">
        <select {...bind("universityId")} aria-label="University">
          <option value="" disabled>Select university</option>
          {unis.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        {err("universityId")}
      </div>
      <div className="min-w-0"><input {...bind("firstName")} placeholder="First name" />{err("firstName")}</div>
      <div className="min-w-0"><input {...bind("lastName")} placeholder="Last name" />{err("lastName")}</div>
      <div className="min-w-0"><input {...bind("phone")} type="tel" placeholder="Phone number" />{err("phone")}</div>
      <div className="min-w-0"><FileInput name="photo" label="Photo" accept="image/jpeg,image/png,image/webp" maxMB={2} /></div>
      {state.message && <p role="alert" className="note sm:col-span-2">{state.message}</p>}
      <button disabled={pending} className="disabled:opacity-50 sm:col-span-2">{pending ? "Submitting..." : "Submit form"}</button>
    </form>
  );
}
