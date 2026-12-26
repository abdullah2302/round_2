import Link from "next/link";
import { logout } from "@/actions/auth";
import { getProfile } from "@/lib/supabase";
import { db } from "@/lib/db";
import NotificationCenter from "./NotificationCenter";
import type { NotificationView } from "@/actions/notifications";

export default async function Navbar() {
  const me = await getProfile();
  let initialNotifications: NotificationView[] = [];
  let unreadCount = 0;
  if (me) {
    const [rows, unread] = await Promise.all([
      db.notification.findMany({
        where: { recipientId: me.id },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, title: true, message: true, href: true, createdAt: true, readAt: true },
      }),
      db.notification.count({ where: { recipientId: me.id, readAt: null } }),
    ]);
    initialNotifications = rows.map((notification) => ({
      ...notification,
      createdAt: notification.createdAt.toISOString(),
      readAt: notification.readAt?.toISOString() ?? null,
    }));
    unreadCount = unread;
  }
  return (
    <nav className="border-b border-brand/15 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-5 sm:px-8 sm:py-4">
        <Link href="/" className="text-xl font-bold text-brand sm:mr-auto">Uni Portal</Link>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-brand/10 pt-3 text-sm sm:flex-nowrap sm:justify-end sm:border-0 sm:pt-0 sm:text-base">
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          {me ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <NotificationCenter initialNotifications={initialNotifications} initialUnreadCount={unreadCount} />
              <span className="min-w-0 max-w-24 truncate font-semibold sm:max-w-32" title={me.name}>{me.name}</span>
              <form action={logout}><button className="px-3 py-2 text-sm sm:px-4 sm:py-2.5 sm:text-base">Logout</button></form>
            </>
          ) : (
            <>
              <Link href="/signup" className="font-semibold text-brand">Sign up</Link>
              <Link href="/login" className="rounded-lg bg-accent px-4 py-2 font-semibold text-ink">Login</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
