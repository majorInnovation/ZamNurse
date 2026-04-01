import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BadgeDollarSign, FileUp, ShieldCheck } from "lucide-react"

export function SellerCTA() {
  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        <div className="rounded-2xl bg-primary/5 p-8 md:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Have Study Materials to Share?</h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Sell your nursing materials to Zam Nurse for a one-time payment. Help fellow students while earning money.
            </p>

            <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="flex flex-col items-center gap-2">
                <FileUp className="h-8 w-8 text-primary" />
                <span className="font-medium">Upload Materials</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <ShieldCheck className="h-8 w-8 text-primary" />
                <span className="font-medium">Get Verified</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <BadgeDollarSign className="h-8 w-8 text-primary" />
                <span className="font-medium">Receive Payment</span>
              </div>
            </div>

            <p className="text-base font-medium text-primary">Login to your account and use the dashboard to sell your materials.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
