import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getUserProfile } from "@/lib/utils/user";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ScrollStorytelling } from "@/components/landing/ScrollStorytelling";
import { FeaturesGrid } from "@/components/landing/FeaturesGrid";
import { Footer } from "@/components/landing/Footer";

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; next?: string }>;
}) {
  const params = await searchParams;
  if (params.code) {
    const next = params.next ?? "/dashboard";
    redirect(
      `/auth/callback?code=${encodeURIComponent(params.code)}&next=${encodeURIComponent(next)}`
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userProfile = getUserProfile(user);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar userProfile={userProfile} />
      <main>
        <HeroSection isAuthenticated={Boolean(user)} />
        <ScrollStorytelling />
        <FeaturesGrid />
      </main>
      <Footer />
    </div>
  );
}
