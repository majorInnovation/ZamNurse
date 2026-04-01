"use client"


import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, FileUp, XCircle, BadgeDollarSign } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"


export default function SellerDashboardPage() {
  const { user } = useAuth()
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true)
      setError("")
      const { data, error } = await supabase.from('submissions').select('*').eq('user_id', user?.id)
      if (error) {
        setError(error.message)
        setSubmissions([])
      } else {
        setSubmissions(data || [])
      }
      setLoading(false)
    }
    if (user?.id) fetchSubmissions()
  }, [user?.id])

  const stats = {
    pending: submissions.filter((s) => s.status === "pending").length,
    approved: submissions.filter((s) => s.status === "approved").length,
    rejected: submissions.filter((s) => s.status === "rejected").length,
  }

  const recentSubmissions = submissions.slice(0, 3)

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Seller Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name?.split(" ")[0]}</p>
        </div>
        <Link href="/dashboard/submit">
          <Button>
            <FileUp className="mr-2 h-4 w-4" />
            Submit New Material
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.approved}</p>
              <p className="text-xs text-muted-foreground">Approved</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.rejected}</p>
              <p className="text-xs text-muted-foreground">Rejected</p>
            </div>
          </CardContent>
        </Card>
        
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/dashboard/submit">
              <div className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-muted">
                <FileUp className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">Submit Material</p>
                  <p className="text-sm text-muted-foreground">Upload a new book, notes, or past paper</p>
                </div>
              </div>
            </Link>
            <Link href="/dashboard/seller/submissions">
              <div className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-muted">
                <Clock className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">Track Submissions</p>
                  <p className="text-sm text-muted-foreground">View status of your submissions</p>
                </div>
              </div>
            </Link>
            <Link href="/dashboard/profile">
              <div className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-muted">
                <BadgeDollarSign className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">Payment Details</p>
                  <p className="text-sm text-muted-foreground">Update your mobile money number</p>
                </div>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Submissions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Submissions</CardTitle>
            <CardDescription>Your latest material submissions</CardDescription>
          </div>
          <Link href="/dashboard/seller/submissions" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {recentSubmissions.length > 0 ? (
            <div className="space-y-4">
              {recentSubmissions.map((submission) => (
                <div key={submission.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{submission.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Submitted {new Date(submission.submitted_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    variant={
                      submission.status === "approved"
                        ? "default"
                        : submission.status === "rejected"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {submission.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              <p>No submissions yet</p>
              <Link href="/dashboard/submit">
                <Button variant="outline" className="mt-4 bg-transparent">
                  Submit Your First Material
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
