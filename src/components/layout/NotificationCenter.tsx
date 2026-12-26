"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell, faCheck, faCircleInfo, faTriangleExclamation, faXmark } from "@fortawesome/free-solid-svg-icons";
import {
  claimNotificationToasts,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationView,
} from "@/actions/notifications";

type Props = {
  initialNotifications: NotificationView[];
  initialUnreadCount: number;
};

export default function NotificationCenter({ initialNotifications, initialUnreadCount }: Props) {
  const router = useRouter();
  const knownIds = useRef(new Set(initialNotifications.map((notification) => notification.id)));
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [toasts, setToasts] = useState<NotificationView[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timers: number[] = [];

    async function poll() {
      try {
        const fresh = await claimNotificationToasts();
        if (!active) return;
        setError("");
        if (fresh.length === 0) return;

        const newlyAdded = fresh.filter((notification) => !knownIds.current.has(notification.id));
        fresh.forEach((notification) => knownIds.current.add(notification.id));
        if (newlyAdded.length) {
          setNotifications((current) => [...newlyAdded, ...current].slice(0, 10));
          setUnreadCount((current) => current + newlyAdded.length);
        }
        setToasts((current) => [...current, ...fresh]);
        fresh.forEach((notification) => {
          timers.push(window.setTimeout(() => {
            setToasts((current) => current.filter((toast) => toast.id !== notification.id));
          }, 7000));
        });
      } catch (cause) {
        console.error("Unable to check for notification toasts", cause);
        if (active) setError("Notifications are temporarily unavailable.");
      }
    }

    void poll();
    const interval = window.setInterval(() => void poll(), 20000);
    return () => {
      active = false;
      window.clearInterval(interval);
      timers.forEach(window.clearTimeout);
    };
  }, []);

  async function openNotification(notification: NotificationView) {
    setError("");
    setOpen(false);
    try {
      if (!notification.readAt) {
        await markNotificationRead(notification.id);
        const readAt = new Date().toISOString();
        setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, readAt } : item));
        setUnreadCount((current) => Math.max(0, current - 1));
      }
      if (notification.href) router.push(notification.href);
    } catch (cause) {
      console.error("Unable to mark notification as read", cause);
      setError("Could not update this notification. Please try again.");
      setOpen(true);
    }
  }

  async function markAllRead() {
    setBusy(true);
    setError("");
    try {
      await markAllNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? readAt })));
      setUnreadCount(0);
    } catch (cause) {
      console.error("Unable to mark notifications as read", cause);
      setError("Could not mark notifications as read. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="relative">
        <button
          type="button"
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
          aria-expanded={open}
          aria-controls="notification-panel"
          onClick={() => setOpen((value) => !value)}
          className="relative flex items-center gap-2 px-3 py-2 text-sm sm:text-base"
        >
          <FontAwesomeIcon icon={faBell} aria-hidden="true" />
          <span className="sm:hidden">Notifications</span>
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-accent px-1 text-center text-xs font-bold leading-5 text-ink">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
        {open && (
          <section id="notification-panel" aria-label="Notifications" className="absolute right-0 z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-brand/15 bg-white p-4 text-ink shadow-xl">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-bold">Notifications</h2>
              <button
                type="button"
                onClick={markAllRead}
                disabled={busy || unreadCount === 0}
                className="flex items-center gap-1 bg-white px-2 py-1 text-xs text-brand hover:bg-paper disabled:opacity-50"
              >
                <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
                Mark all read
              </button>
            </div>
            {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-800">{error}</p>}
            {notifications.length === 0 ? (
              <p className="py-5 text-center text-sm text-ink/60">You’re all caught up.</p>
            ) : (
              <ul className="max-h-96 space-y-2 overflow-y-auto">
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => void openNotification(notification)}
                      className={`w-full rounded-xl p-3 text-left text-ink hover:bg-paper ${notification.readAt ? "bg-white" : "bg-brand/5"}`}
                    >
                      <span className="flex items-start gap-2">
                        <FontAwesomeIcon icon={faBell} className="mt-1 text-brand" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block break-words font-semibold">{notification.title}</span>
                          <span className="mt-1 block break-words text-sm text-ink/70">{notification.message}</span>
                          <time className="mt-2 block text-xs text-ink/50" dateTime={notification.createdAt}>
                            {new Date(notification.createdAt).toLocaleString()}
                          </time>
                        </span>
                        {!notification.readAt && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      <div className="fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3" aria-live="polite" aria-relevant="additions">
        {toasts.map((notification) => (
          <div key={notification.id} role="status" className="flex items-start gap-3 rounded-xl border border-brand/15 bg-white p-4 text-ink shadow-xl">
            <FontAwesomeIcon icon={faCircleInfo} className="mt-1 text-brand" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{notification.title}</p>
              <p className="mt-1 break-words text-sm text-ink/70">{notification.message}</p>
              {notification.href && (
                <button type="button" onClick={() => void openNotification(notification)} className="mt-2 bg-white p-0 text-sm text-brand underline hover:bg-white">
                  View details
                </button>
              )}
            </div>
            <button type="button" aria-label="Dismiss notification toast" onClick={() => setToasts((current) => current.filter((item) => item.id !== notification.id))} className="bg-white p-1 text-ink/60 hover:bg-white">
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>
          </div>
        ))}
        {error && !open && (
          <p role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800 shadow-xl">
            <FontAwesomeIcon icon={faTriangleExclamation} aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
    </>
  );
}
