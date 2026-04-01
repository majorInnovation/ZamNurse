"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, CheckCircle, Clock, Eye, FileText, StickyNote, XCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"

const typeIcons = {
  book: BookOpen,
  past_paper: FileText,
  notes: StickyNote,
}

const statusConfig = {
  pending: { icon: Clock, label: "Pending", variant: "secondary" as const, color: "text-yellow-600" },
  approved: { icon: CheckCircle, label: "Approved", variant: "default" as const, color: "text-green-600" },
  rejected: { icon: XCircle, label: "Rejected", variant: "destructive" as const, color: "text-red-600" },
}

export default function AdminSubmissionsPage() {

  const [filter, setFilter] = useState<string>("all")
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('submissions')
        .select('*')
        .order('submitted_at', { ascending: false })
      if (!error && data) {
        setSubmissions(data)
      }
      setLoading(false)
    }
    fetchSubmissions()
  }, [])

  const filteredSubmissions = submissions.filter((s) => filter === "all" || s.status === filter)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Submissions</h1>
          <p className="text-muted-foreground">Review and manage seller submissions</p>
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="rejected">Rejected</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center">Loading...</div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <p>No submissions found</p>
          </div>
        ) : (
          filteredSubmissions.map((submission) => {
            const TypeIcon = typeIcons[submission.type]
            const status = statusConfig[submission.status]
            const StatusIcon = status.icon

            return (
              <Card key={submission.id}>
                <CardContent className="p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <TypeIcon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{submission.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          by {submission.seller_name || submission.sellerName || "-"} - {submission.program}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge variant="outline">Year {submission.year}</Badge>
                          <Badge variant="outline">Sem {submission.semester}</Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge variant={status.variant} className="gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                      {submission.status === "pending" && (
                        <Link href={`/admin/submissions/${submission.id}`}>
                          <Button size="sm">
                            <Eye className="mr-2 h-4 w-4" />
                            Review
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                    {/* Hydration-safe date formatting */}
                    <SubmissionDate date={submission.submitted_at} />
                    {submission.reviewed_at && (
                      <SubmissionDate date={submission.reviewed_at} />
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}

// Helper component for hydration-safe date formatting
function SubmissionDate({ date }: { date: string }) {
  const [formatted, setFormatted] = useState("");
  useEffect(() => {
    if (date) setFormatted(new Date(date).toLocaleDateString());
  }, [date]);
  return <span>{formatted}</span>;
}
