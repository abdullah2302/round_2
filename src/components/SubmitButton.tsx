"use client";
import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

export default function SubmitButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return <button {...props} disabled={pending} className={`disabled:opacity-50 ${props.className ?? ""}`}>{pending ? "Please wait..." : children}</button>;
}
