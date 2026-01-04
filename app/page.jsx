import { createClient } from "@/utils/supabase/server";
import { FeaturesSection } from "./components/features-section";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { HeroSection } from "./components/hero-section";
import { HowItWorksSection } from "./components/how-it-works-section";
import { StatsSection } from "./components/stats-section";
import { TrendingDown } from "lucide-react";


export default async function Home() {
  
    const supabase = await createClient();
    const {data: {user}} = await supabase.auth.getUser();

    const product = [];

  return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="w-full flex items-center justify-around flex-col">
        <HeroSection/>

        {user && product.lengkth === 0 && (
          <section className="max-w-3xl mx-auto px-4 pb-20 text-center">
            <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12">
              <TrendingDown className="w-16 h-16 text-gray-400 mx-auto mb-4"/>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No products yet</h3>
              <p className="text-gray-600">
                Add your first product above to start tracking prices!
              </p>
            </div>
          </section>
        )}



        {/* <StatsSection />
        <HowItWorksSection />
        <FeaturesSection /> */}
      </main>
      <Footer />
    </div>
  )
}
