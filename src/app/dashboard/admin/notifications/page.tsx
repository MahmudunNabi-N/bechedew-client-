"use client";
import { NotificationsPanel } from "@/components/notifications-panel";
import { PageHeader } from "@/components/ui/misc";
export default function Page() {
  return (
    <div>
      <PageHeader title="Notifications" description="Your administrator notifications." />
      <NotificationsPanel basePath="/dashboard/admin/notifications" />
    </div>
  );
}
