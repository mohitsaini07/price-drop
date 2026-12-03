import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getUserProfile } from "@/lib/utils/user";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { Footer } from "@/components/landing/Footer";

const ScrollStorytelling = dynamic(() =>
  import("@/components/landing/ScrollStorytelling").then(
    (mod) => mod.ScrollStorytelling
  )
);

const FeaturesGrid = dynamic(() =>
  import("@/components/landing/FeaturesGrid").then((mod) => mod.FeaturesGrid)
);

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

  const cookieStore = await cookies();
  const hasSessionCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  let user = null;
  if (hasSessionCookie) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  }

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
