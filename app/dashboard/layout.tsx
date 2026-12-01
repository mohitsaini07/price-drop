import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getUserNotifications } from "@/lib/services/products";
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

  if (!user) {
    redirect("/");
  }

  const notifications = await getUserNotifications();
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <DashboardShell
      userEmail={user.email ?? "Signed-in User"}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
