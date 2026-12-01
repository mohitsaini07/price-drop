import { createClient } from "@/utils/supabase/server";
import { getUserNotificationPreferences } from "@/lib/services/products";
import { SettingsClient } from "@/components/dashboard/SettingsClient";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const preferences = await getUserNotificationPreferences();

  return (
    <SettingsClient
      userEmail={user?.email ?? ""}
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
