"use client"
// Subscription plans constant
const SUBSCRIPTION_PLANS = [
  {
    id: "monthly",
    name: "Monthly",
    duration: "1 Month",
    price: "50",
    currency: "ZMW",
    features: ["Unlimited downloads", "Access to all materials", "Priority support"],
    popular: false,
  },
  {
    id: "quarterly",
    name: "Quarterly",
    duration: "3 Months",
    price: "120",
    currency: "ZMW",
    features: ["Unlimited downloads", "Access to all materials", "Priority support"],
    popular: true,
  },
  {
    id: "yearly",
    name: "Yearly",
    duration: "12 Months",
    price: "400",
    currency: "ZMW",
    features: ["Unlimited downloads", "Access to all materials", "Priority support"],
    popular: false,
  },
]

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Check, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
// Removed mock-data import. Fetch subscription plans from Supabase if needed.

export default function SubscribePage() {
  const router = useRouter()
  const { user, updateProfile } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptUrl, setReceiptUrl] = useState<string>("")
  const [step, setStep] = useState<"select" | "upload" | "submitted">("select")
  const [error, setError] = useState("")

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId)
    setStep("upload")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setReceiptFile(file)
  }

  const handleSubmitReceipt = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!receiptFile || !selectedPlan) {
      setError("Please select a plan and upload your payment receipt.")
      return
    }
    setIsLoading(true)
    // Upload receipt to Supabase Storage
    const fileExt = receiptFile.name.split('.').pop()
    const filePath = `receipts/${user.id}-${Date.now()}.${fileExt}`
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(filePath, receiptFile)
    if (uploadError) {
      setError("Receipt upload failed: " + uploadError.message)
      setIsLoading(false)
      return
    }
    const { data: publicUrlData } = supabase.storage.from('receipts').getPublicUrl(filePath)
    const fileUrl = publicUrlData?.publicUrl
    setReceiptUrl(fileUrl)
    // Create subscription request
    await supabase.from('subscriptions').insert({
      user_id: user.id,
      user_name: user.name,
      user_email: user.email,
      plan: selectedPlan,
      requested_at: new Date().toISOString(),
      status: 'pending',
      receipt_url: fileUrl,
    })
    setIsLoading(false)
    router.push("/subscribe/status")
  }

  if (!user) {
    router.push("/login")
    return null
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-6 w-6 text-primary-foreground" />
        </div>
        <span className="text-2xl font-bold">Zam Nurse</span>
      </Link>

      {step === "select" && (
        <>
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-3xl font-bold">Choose Your Plan</h1>
            <p className="text-muted-foreground">Unlock unlimited access to all study materials</p>
          </div>
          <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <Card key={plan.id} className={`relative flex flex-col ${plan.popular ? "border-primary shadow-lg" : ""}`}>
                {plan.popular && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Most Popular</Badge>}
                <CardHeader className="text-center">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.duration}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="mb-6 text-center">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground"> {plan.currency}</span>
                  </div>
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => handlePlanSelect(plan.id)}
                    disabled={isLoading}
                  >
                    Subscribe
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Pay manually via MTN, Airtel, or Zamtel mobile money. After payment, upload your receipt below.
            <br />
            <Link href="/dashboard" className="text-primary hover:underline">
              Skip for now
            </Link>
          </p>
        </>
      )}

      {step === "upload" && (
        <form onSubmit={handleSubmitReceipt} className="max-w-md w-full space-y-6 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-2">Upload Payment Receipt</h2>
          <p className="text-muted-foreground mb-4">Send payment to Zam Nurse via MTN, Airtel, or Zamtel. Then upload your payment screenshot below.</p>
          <div>
            <input type="file" accept="image/*" onChange={handleFileChange} required />
          </div>
          {error && <div className="text-red-600 font-medium">{error}</div>}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Submit Receipt
          </Button>
        </form>
      )}

      {step === "submitted" && (
        <div className="max-w-md w-full space-y-6 bg-white p-6 rounded-lg shadow text-center">
          <h2 className="text-xl font-bold mb-2">Payment Under Review</h2>
          <p className="text-muted-foreground mb-4">Your payment is under review. Please wait up to 24 hours for confirmation.</p>
          {receiptUrl && <img src={receiptUrl} alt="Receipt" className="mx-auto max-h-48 rounded border" />}
          <Link href="/dashboard">
            <Button className="w-full mt-4">Go to Dashboard</Button>
          </Link>
        </div>
      )}
    </div>
  )
}
