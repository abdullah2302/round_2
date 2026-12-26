import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-brand/15 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-8 md:grid-cols-3">
        <div>
          <Link href="/" className="text-xl font-bold text-brand">Uni Portal</Link>
          <p className="mt-3 max-w-sm text-sm text-ink/65">A connected workspace for student, agent and university applications.</p>
        </div>
        <div>
          <h2 className="mb-3 font-bold">Explore</h2>
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/">Home</Link>
            <Link href="/about">About</Link>
            <Link href="/dashboard">Dashboard</Link>
          </div>
        </div>
        <div>
          <h2 className="mb-3 font-bold">Account</h2>
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/login">Login</Link>
            <Link href="/dashboard">Applications</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-brand/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-ink/60 sm:px-8">© {new Date().getFullYear()} Uni Portal. All rights reserved.</p>
      </div>
    </footer>
  );
}
