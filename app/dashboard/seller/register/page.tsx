"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BookOpen, Check, FileUp, Loader2, ShieldCheck, BadgeDollarSign } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export default function SellerRegisterPage() {
  const router = useRouter()
  const { user, updateProfile } = useAuth()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    phone: "",
    bio: "",
    experience: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 1000))

    if (user) {
      updateProfile({ role: "seller" })
    }

    router.push("/seller")
    setIsLoading(false)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-6 w-6 text-primary-foreground" />
        </div>
        <span className="text-2xl font-bold">Zam Nurse</span>
      </Link>

      {step === 1 && (
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Become a Seller</CardTitle>
            <CardDescription>Sell your nursing materials to Zam Nurse for a one-time payment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-8 grid gap-6 sm:grid-cols-3">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <FileUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">Upload Materials</h3>
                <p className="text-sm text-muted-foreground">Submit your books, notes, or past papers</p>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">Get Verified</h3>
                <p className="text-sm text-muted-foreground">Our team reviews for quality and accuracy</p>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <BadgeDollarSign className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">Get Paid</h3>
                <p className="text-sm text-muted-foreground">Receive one-time payment via mobile money</p>
              </div>
            </div>

            <Alert className="mb-6">
              <AlertDescription>
                <strong>Full Buyout Model:</strong> When your material is approved, Zam Nurse purchases it for a
                one-time payment. The material becomes property of Zam Nurse and will be available to all subscribers.
              </AlertDescription>
            </Alert>

            <div className="flex justify-center">
              {user ? (
                <Button size="lg" onClick={() => setStep(2)}>
                  Continue to Registration
                </Button>
              ) : (
                <div className="text-center">
                  <p className="mb-4 text-muted-foreground">You need an account to become a seller</p>
                  <div className="flex gap-3">
                    <Button asChild variant="outline">
                      <Link href="/login">Sign In</Link>
                    </Button>
                    <Button asChild>
                      <Link href="/signup">Create Account</Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Seller Profile</CardTitle>
            <CardDescription>Tell us about yourself and your expertise</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number (Mobile Money)</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g., 0971234567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Used for receiving payments via MTN MoMo or Airtel Money
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience">Nursing Experience</Label>
                <Input
                  id="experience"
                  placeholder="e.g., 5 years clinical nursing, Lecturer"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">About You</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us about your background and the type of materials you plan to contribute..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              <div className="rounded-lg bg-muted p-4">
                <h4 className="mb-2 font-medium">By registering, you agree to:</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                    Submit only original or properly licensed materials
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                    Transfer full ownership upon approval and payment
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                    Provide accurate information about materials
                  </li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Complete Registration
                </Button>
              </div>
            </CardContent>
          </form>
        </Card>
      )}
    </div>
  )
}
