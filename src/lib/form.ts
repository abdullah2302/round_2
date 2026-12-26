import { redirect } from "next/navigation";
export const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export function fail(path: string, msg: string): never {
  redirect(`${path}?msg=${encodeURIComponent(msg)}`);
}
