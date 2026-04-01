import { Header } from "@/components/landing/header"
import { Hero } from "@/components/landing/hero"
import { Features } from "@/components/landing/features"
import { Pricing } from "@/components/landing/pricing"
import { SellerCTA } from "@/components/landing/seller-cta"
import { Footer } from "@/components/landing/footer"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col relative overflow-x-hidden">
      {/* Stylish accent background image */}
      <img
        src="/pictures/1000_F_688624572_MX3sKqm4nq4rAFmNPH1jEa9mPJDr0U8j.jpg"
        alt="Landing Accent"
        className="landing-accent-bg"
        aria-hidden="true"
      />
      <Header />
      <main className="flex-1 relative z-10">
        <Hero />
        <Features />
        <section id="pricing">
          <Pricing />
        </section>
        <SellerCTA />
      </main>
      <Footer />
    </div>
  )
}
