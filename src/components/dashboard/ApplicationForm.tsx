"use client";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import type { Profile } from "@prisma/client";
import { submitApplication } from "@/actions/applications";
import FileInput from "./FileInput";

export default function ApplicationForm({ students, unis }: { students: Profile[]; unis: Profile[] }) {
  const [state, action, pending] = useActionState(submitApplication, {});
  const [values, setValues] = useState({
    studentId: "",
    universityId: "",
    firstName: "",
    lastName: "",
    phone: "",
  });

  const bind = (key: keyof typeof values) => ({
    name: key,
    value: values[key],
    required: true,
    onChange: (event: { target: { value: string } }) =>
      setValues({ ...values, [key]: event.target.value }),
  });

  const errorFor = (key: string) => {
    const message = state.errors?.[key]?.[0];
    return message ? <span className="text-sm text-red-700">{message}</span> : null;
  };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }
  return (
    <form
      className="panel mb-8 grid min-w-0 gap-3 sm:grid-cols-2"
      onSubmit={handleSubmit}
    >
      <div className="min-w-0">
        <select
          {...bind("studentId")}
          aria-label="Student"
          onChange={(event) => {
            const selectedStudent = students.find(
              (student) => student.id === event.target.value,
            );
            const [firstName, ...lastNameParts] = selectedStudent?.name.split(" ") ?? [""];

            setValues({
              ...values,
              studentId: event.target.value,
              firstName,
              lastName: lastNameParts.join(" "),
            });
          }}
        >
          <option value="" disabled>Select student</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name} ({student.email})
            </option>
          ))}
        </select>
        {errorFor("studentId")}
      </div>

      <div className="min-w-0">
        <select {...bind("universityId")} aria-label="University">
          <option value="" disabled>Select university</option>
          {unis.map((university) => (
            <option key={university.id} value={university.id}>
              {university.name}
            </option>
          ))}
        </select>
        {errorFor("universityId")}
      </div>

      <div className="min-w-0">
        <input {...bind("firstName")} placeholder="First name" />
        {errorFor("firstName")}
      </div>

      <div className="min-w-0">
        <input {...bind("lastName")} placeholder="Last name" />
        {errorFor("lastName")}
      </div>

      <div className="min-w-0">
        <input {...bind("phone")} type="tel" placeholder="Phone number" />
        {errorFor("phone")}
      </div>

      <div className="min-w-0">
        <FileInput
          name="photo"
          label="Photo"
          accept="image/jpeg,image/png,image/webp"
          maxMB={2}
        />
      </div>

      {state.message && (
        <p role="alert" className="note sm:col-span-2">
          {state.message}
        </p>
      )}
      <button disabled={pending} className="disabled:opacity-50 sm:col-span-2">
        {pending ? "Submitting..." : "Submit form"}
      </button>
    </form>
  );
}