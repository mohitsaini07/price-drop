import { FeaturesSection } from "./components/features-section";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { HeroSection } from "./components/hero-section";
import { HowItWorksSection } from "./components/how-it-works-section";
import { StatsSection } from "./components/stats-section";


export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="w-full flex items-center justify-around flex-col">
        <HeroSection/>
        <StatsSection />
        <HowItWorksSection />
        <FeaturesSection />
      </main>
      <Footer />
    </div>
  )
}
