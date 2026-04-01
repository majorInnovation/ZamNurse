"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Sidebar } from "@/components/dashboard/sidebar"
import { MobileNav } from "@/components/dashboard/mobile-nav"
import { DashboardHeader } from "@/components/dashboard/header"
import { useEffect } from "react"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      console.log('[DashboardLayout] User object:', user)
      if (!user) {
        router.push("/login")
      } else {
        const missing = []
        if (!user.name) missing.push('name')
        if (!user.institution) missing.push('institution')
        if (!user.program) missing.push('program')
        if (!user.year) missing.push('year')
        if (!user.semester) missing.push('semester')
        if (!user.qualification) missing.push('qualification')
        if (missing.length > 0) {
          console.log('[DashboardLayout] Missing fields:', missing)
          router.push("/onboarding")
        }
      }
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <DashboardHeader />
      <main className="pb-20 lg:pb-0 lg:pl-64">
        <div className="container mx-auto p-4 md:p-6">{children}</div>
      </main>
      <MobileNav />
    </div>
  )
}
