import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getUserNotificationPreferences } from "@/lib/services/products";
import { getUserProfile } from "@/lib/utils/user";
import { SettingsClient } from "@/components/dashboard/SettingsClient";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userProfile = getUserProfile(user);
  if (!userProfile) {
    redirect("/");
  }

  const preferences = await getUserNotificationPreferences();

  return (
    <SettingsClient
      userProfile={userProfile}
      preferences={
        preferences ?? {
          user_id: user?.id ?? "",
          email_enabled: true,
          notify_on_any_drop: true,
          notify_on_target_price: true,
          min_drop_percentage: 1,
          digest_frequency: "instant",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      }
    />
  );
}
