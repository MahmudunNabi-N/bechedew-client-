"use client";
import { NotificationsPanel } from "@/components/notifications-panel";
import { PageHeader } from "@/components/ui/misc";
export default function Page() {
  return (
    <div>
      <PageHeader title="Notifications" description="Order, payment and application updates for your account." />
      <NotificationsPanel basePath="/dashboard/user/notifications" />
    </div>
  );
}
