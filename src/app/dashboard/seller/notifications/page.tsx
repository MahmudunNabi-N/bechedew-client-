"use client";
import { NotificationsPanel } from "@/components/notifications-panel";
import { PageHeader } from "@/components/ui/misc";
export default function Page() {
  return (
    <div>
      <PageHeader title="Notifications" description="New orders, payments and listing decisions." />
      <NotificationsPanel basePath="/dashboard/seller/notifications" />
    </div>
  );
}
