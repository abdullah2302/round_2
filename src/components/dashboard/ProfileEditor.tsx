import { updateProfile } from "@/actions/profile";
import SubmitButton from "@/components/SubmitButton";

export default function ProfileEditor({ name }: { name: string }) {
  return (
    <details className="mb-6">
      <summary className="cursor-pointer font-semibold text-brand">Edit profile</summary>
      <form action={updateProfile} className="panel mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <label className="min-w-0 text-sm font-medium">
          Display name
          <input name="name" defaultValue={name} minLength={2} maxLength={80} required className="mt-1" />
        </label>
        <SubmitButton className="w-full sm:w-auto">Save profile</SubmitButton>
      </form>
    </details>
  );
}
