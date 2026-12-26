import type { Application } from "@prisma/client";
import { updateApplication } from "@/actions/applications";
import SubmitButton from "@/components/SubmitButton";
import DeleteApplicationForm from "./DeleteApplicationForm";

export default function ApplicationEditor({ app }: { app: Application }) {
  return (
    <section className="panel mt-4 space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Edit pending application</h2>
        <p className="mt-1 text-sm text-ink/70">Applicant name and phone can be changed until the university reviews the application.</p>
      </div>
      <form action={updateApplication} className="grid gap-3 sm:grid-cols-2">
        <input type="hidden" name="id" value={app.id} />
        <label className="text-sm font-medium">
          First name
          <input name="firstName" defaultValue={app.firstName} required className="mt-1" />
        </label>
        <label className="text-sm font-medium">
          Last name
          <input name="lastName" defaultValue={app.lastName} required className="mt-1" />
        </label>
        <label className="text-sm font-medium">
          Phone
          <input name="phone" type="tel" defaultValue={app.phone} required className="mt-1" />
        </label>
        <div className="flex items-end sm:col-span-2">
          <SubmitButton className="w-full sm:w-auto">Save changes</SubmitButton>
        </div>
      </form>
      <div className="border-t border-brand/10 pt-4">
        <DeleteApplicationForm id={app.id} />
      </div>
    </section>
  );
}
