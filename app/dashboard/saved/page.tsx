"use client"


import { useState, useEffect } from "react"
import { MaterialCard } from "@/components/dashboard/material-card"
import { Button } from "@/components/ui/button"
import { Star } from "lucide-react"
import Link from "next/link"
// Removed mock-data import. Fetch saved materials from Supabase only.
import { useAuth } from "@/lib/auth-context"
import { supabase } from "@/lib/supabase"

export default function SavedPage() {
  const { user } = useAuth()
  const [saved, setSaved] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!user) {
      // Don't fetch if user is not loaded yet
      return
    }

    const fetchSaved = async () => {
      setLoading(true)
      setError("")
      // Fetch materials through the saved_materials join table
      const { data, error } = await supabase
        .from('saved_materials')
        .select('materials(*)')
        .eq('user_id', user.id)

      if (error) {
        setError(error.message)
        setSaved([])
      } else {
        setSaved(data?.map((item) => item.materials).filter(Boolean) || [])
      }
      setLoading(false)
    }
    fetchSaved()
  }, [user])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Saved Materials</h1>
        <p className="text-muted-foreground">Materials you've bookmarked for later</p>
      </div>

      {saved.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {saved.map((material) => <MaterialCard key={material.id} material={material} />)}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
          <Star className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg font-medium">No saved materials</p>
          <p className="text-sm text-muted-foreground">Save materials to find them easily later</p>
          <Link href="/dashboard/browse">
            <Button variant="outline" className="mt-4 bg-transparent">
              Browse Materials
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
