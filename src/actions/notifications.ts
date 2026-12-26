"use server";

import { db } from "@/lib/db";
import { requireProfile } from "@/lib/supabase";

export type NotificationView = {
  id: string;
  title: string;
  message: string;
  href: string | null;
  createdAt: string;
  readAt: string | null;
};

export async function claimNotificationToasts(): Promise<NotificationView[]> {
  const me = await requireProfile();
  const notifications = await db.notification.findMany({
    where: { recipientId: me.id, readAt: null, toastedAt: null },
    orderBy: { createdAt: "asc" },
    take: 3,
    select: { id: true, title: true, message: true, href: true, createdAt: true, readAt: true },
  });
  if (!notifications.length) return [];

  const claimed: NotificationView[] = [];
  const toastedAt = new Date();
  for (const notification of notifications) {
    const result = await db.notification.updateMany({
      where: { id: notification.id, recipientId: me.id, readAt: null, toastedAt: null },
      data: { toastedAt },
    });
    if (result.count === 1) {
      claimed.push({
        ...notification,
        createdAt: notification.createdAt.toISOString(),
        readAt: notification.readAt?.toISOString() ?? null,
      });
    }
  }
  return claimed;
}

export async function markNotificationRead(id: string) {
  const me = await requireProfile();
  await db.notification.updateMany({
    where: { id, recipientId: me.id, readAt: null },
    data: { readAt: new Date() },
  });
}

export async function markAllNotificationsRead() {
  const me = await requireProfile();
  await db.notification.updateMany({
    where: { recipientId: me.id, readAt: null },
    data: { readAt: new Date() },
  });
}
