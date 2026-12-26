import type { Application, Role } from "@prisma/client";
import { resendDocument, reviewApplication } from "@/actions/applications";
import SubmitButton from "@/components/SubmitButton";
import FileInput from "./FileInput";

export default function Review({ app, role, docs }: { app: Application; role: Role; docs: { path: string | null; signedUrl: string | null }[] }) {
  return (
    <section className="panel mt-4 space-y-3">
      <p>Status: <b>{app.status}</b></p>
      {app.comment && <p className="note">{app.comment}</p>}
      <ul>
        {docs.map((d) => <li key={d.path}><a href={d.signedUrl ?? undefined} target="_blank" className="underline">{d.path === app.idCardPath ? "ID document" : "Transcript"}</a></li>)}
      </ul>
      {role === "UNIVERSITY" && (
        <form action={reviewApplication} className="space-y-3">
          <input type="hidden" name="id" value={app.id} />
          <select name="status" aria-label="Status" defaultValue={app.status}>
            <option>PENDING</option><option>ACCEPTED</option><option>REJECTED</option>
          </select>
          <input name="comment" defaultValue={app.comment ?? ""} placeholder="Reason or missing document" maxLength={500} />
          <SubmitButton>Save review</SubmitButton>
        </form>
      )}
      {role === "AGENT" && app.status !== "ACCEPTED" && (
        <form action={resendDocument} className="space-y-3">
          <input type="hidden" name="id" value={app.id} />
          <select name="field" aria-label="Document"><option value="transcriptPath">Transcript</option><option value="idCardPath">ID document</option></select>
          <FileInput name="file" label="Replacement PDF" accept="application/pdf" maxMB={1} />
          <SubmitButton>Upload again</SubmitButton>
        </form>
      )}
    </section>
  );
}
