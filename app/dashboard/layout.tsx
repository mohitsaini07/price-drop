import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getUserNotifications } from "@/lib/services/products";
import { getUserProfile } from "@/lib/utils/user";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userProfile = getUserProfile(user);
  if (!userProfile) {
    redirect("/");
  }

  const notifications = await getUserNotifications();
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <DashboardShell userProfile={userProfile} unreadCount={unreadCount}>
      {children}
    </DashboardShell>
  );
}
