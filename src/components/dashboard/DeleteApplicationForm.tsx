"use client";

import { deletePendingApplication } from "@/actions/applications";
import SubmitButton from "@/components/SubmitButton";

export default function DeleteApplicationForm({ id }: { id: string }) {
  return (
    <form
      action={deletePendingApplication}
      onSubmit={(event) => {
        if (!window.confirm("Delete this pending application? This cannot be undone.")) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <SubmitButton className="bg-red-700 hover:bg-red-800">Delete pending application</SubmitButton>
    </form>
  );
}
