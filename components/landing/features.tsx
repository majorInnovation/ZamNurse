import { Check, Download, School, Smartphone, Star, Users } from "lucide-react"

const features = [
  {
    icon: School,
    title: "Personalized Content",
    description: "Materials filtered by your institution, program, year, and semester for relevant study resources.",
  },
  {
    icon: Download,
    title: "Offline Access",
    description: "Download materials for offline studying. Perfect for areas with limited internet connectivity.",
  },
  {
    icon: Star,
    title: "Verified Quality",
    description: "All materials are reviewed and verified by our team to ensure accuracy and relevance.",
  },
  {
    icon: Smartphone,
    title: "Mobile First",
    description: "Designed for mobile devices. Study on your phone anywhere, anytime.",
  },
  {
    icon: Users,
    title: "Growing Library",
    description: "New materials added regularly from educators and professionals across Zambia.",
  },
  {
    icon: Check,
    title: "Affordable Plans",
    description: "Subscription plans designed to fit student budgets. Pay via MTN MoMo or Airtel Money.",
  },
]

export function Features() {
  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Everything You Need to Succeed</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Zam Nurse provides all the tools and resources you need to excel in your nursing education.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-xl border bg-card p-6 transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
