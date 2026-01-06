import { createClient } from "@/utils/supabase/server";
import { FeaturesSection } from "./components/features-section";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { HeroSection } from "./components/hero-section";
import { HowItWorksSection } from "./components/how-it-works-section";
import { StatsSection } from "./components/stats-section";
import { TrendingDown } from "lucide-react";
import { getProducts } from "./actions";
import ProductCard from "@/components/ProductCard";


export default async function Home() {
  
    const supabase = await createClient();
    const {data: {user}} = await supabase.auth.getUser();

    const products = user ? await getProducts() : []

    // const FEATURES = [
    //   {
    //     icon: TrendingDown,
    //     title: "Track prices",
    //     description: "Get instant price alerts when prices drop."
    //   },
    //   {
    //     icon: TrendingDown,
    //     title: "Track prices",
    //     description: "Get instant price alerts when prices drop."
    //   },
    //   {
    //     icon: TrendingDown,
    //     title: "Track prices",
    //     description: "Get instant price alerts when prices drop."
    //   },
    // ]

  return (
    <div className="min-h-screen">
      <Header user={user} />
      <main className="w-full flex items-center justify-around flex-col">
        <HeroSection user={user}/>

        {/* Features */}
        {/* <section>
        {
          products.length === 0 && (
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16">
              {
                FEATURES.map(({icon: Icon, title, description})=> (
                  <div key={title} className="flex flex-col items-center justify-center">
                    <Icon className="w-16 h-16 text-primary mb-4" />
                    <h3 className="text-lg font-semibold mb-2">{title}</h3>
                    <p className="text-muted-foreground text-sm text-center">{description}</p>
                  </div>
                ))
              }
            </div>
          )
        }
        </section> */}

        {
          user && products.length > 0 && (
            <section className="w-full max-w-7xl mx-auto px-4 pb-20">
              <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-6">
                <h3 className="text-2xl font-semibold text-gray-900">Your Tracked Products</h3>
                <span className="text-sm text-gray-500">
                  {products.length} {products.length === 1 ? "product" : "products"}
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-2 items-start">
                {
                  products.map((product)=> (
                    <ProductCard key={product.id} product={product}/>
                  ))
                }
              </div>

            </section>
          )
        }

        {user && products.length === 0 && (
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
