import { getUserNotifications } from "@/lib/services/products";
import { NotificationsClient } from "@/components/dashboard/NotificationsClient";

export default async function NotificationsPage() {
  const notifications = await getUserNotifications();
  return <NotificationsClient notifications={notifications} />;
}
