import Link from "next/link";
import { logout } from "@/actions/auth";
import { getProfile } from "@/lib/supabase";

export default async function Navbar() {
  const me = await getProfile();
  return (
    <nav className="border-b border-brand/15 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-4 py-4 sm:px-8">
        <Link href="/" className="mr-auto text-xl font-bold text-brand">Uni Portal</Link>
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        {me ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <span className="font-semibold">{me.name}</span>
            <form action={logout}><button>Logout</button></form>
          </>
        ) : (
          <Link href="/login" className="rounded-lg bg-accent px-4 py-2 font-semibold">Login</Link>
        )}
      </div>
    </nav>
  );
}
