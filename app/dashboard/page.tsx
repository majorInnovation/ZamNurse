"use client"

import { useAuth } from "@/lib/auth-context"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { MaterialCard } from "@/components/dashboard/material-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, FileText, Settings, StickyNote, TrendingUp } from "lucide-react"
import Link from "next/link"


export default function DashboardPage() {
  const { user } = useAuth()
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    const fetchMaterials = async () => {
      setLoading(true)
      try {
        const { data, error } = await supabase.from('materials').select('*')
        if (error) {
          console.error('Error fetching materials:', error)
        }
        if (isMounted) setMaterials(data || [])
      } catch (err) {
        console.error('Unexpected error fetching materials:', err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchMaterials()
    return () => {
      isMounted = false
    }
  }, [])

  // Filter materials based on user profile
  const recommendedMaterials = materials.filter(
    (m) => m.program === user?.program && m.year === user?.year && m.semester === user?.semester,
  )

  const yearMaterials = materials.filter((m) => m.program === user?.program && m.year === user?.year)

  const coreMaterials = materials.filter((m) => m.category === "core")

  const trendingMaterials = [...materials].sort((a, b) => b.downloads - a.downloads).slice(0, 4)

  const stats = {
    books: materials.filter((m) => m.type === "book").length,
    papers: materials.filter((m) => m.type === "past_paper").length,
    notes: materials.filter((m) => m.type === "notes").length,
  }

  if (loading) {
    return <div className="py-12 text-center">Loading...</div>
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Welcome back, {user?.name?.split(" ")[0]}</h1>
          <p className="text-muted-foreground">
            {user?.program} - Year {user?.year}, Semester {user?.semester}
          </p>
        </div>
        <Link href="/dashboard/profile">
          <Button variant="outline" size="sm">
            <Settings className="mr-2 h-4 w-4" />
            Update Semester
          </Button>
        </Link>
      </div>

      {/* Subscription Banner */}
      {user?.subscriptionStatus !== "active" && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="flex flex-col items-center justify-between gap-4 p-4 sm:flex-row">
            <div>
              <p className="font-semibold">Unlock Unlimited Access</p>
              <p className="text-sm text-muted-foreground">Subscribe to download all materials and study offline</p>
            </div>
            <Link href="/subscribe">
              <Button>Subscribe Now</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.books}</p>
              <p className="text-xs text-muted-foreground">Books</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.papers}</p>
              <p className="text-xs text-muted-foreground">Past Papers</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <StickyNote className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.notes}</p>
              <p className="text-xs text-muted-foreground">Notes</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommended for This Semester */}
      {recommendedMaterials.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Badge variant="secondary">For You</Badge>
              Recommended This Semester
            </h2>
            <Link href="/dashboard/browse" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recommendedMaterials.slice(0, 4).map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
        </section>
      )}

      {/* Trending Materials */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <TrendingUp className="h-5 w-5 text-primary" />
            Trending Now
          </h2>
          <Link href="/dashboard/browse" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {trendingMaterials.map((material) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
      </section>

      {/* Core Materials */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <BookOpen className="h-5 w-5 text-primary" />
            Core Nursing Books
          </h2>
          <Link href="/dashboard/browse?category=core" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {coreMaterials.slice(0, 4).map((material) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
      </section>
    </div>
  )
}
