"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function SubscriptionStatusPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-3xl font-bold">Subscription Request Submitted</h1>
        <p className="text-muted-foreground mb-4">Your payment receipt has been received. An admin will review your request soon. You will be notified when your subscription is approved or denied.</p>
        <Link href="/dashboard">
          <Button>Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}
