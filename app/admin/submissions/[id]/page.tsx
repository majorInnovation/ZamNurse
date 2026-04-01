"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ArrowLeft, BookOpen, CheckCircle, FileText, Loader2, StickyNote, XCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { PdfViewer } from "@/components/pdf-viewer"

const typeIcons = {
  book: BookOpen,
  past_paper: FileText,
  notes: StickyNote,
}

const typeLabels = {
  book: "Book",
  past_paper: "Past Paper",
  notes: "Notes",
}

export default function ReviewSubmissionPage({ params }: { params: Promise<{ id: string }> }) {

  const [submission, setSubmission] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [buyoutPrice, setBuyoutPrice] = useState("500")
  const [rejectionReason, setRejectionReason] = useState("")
  const router = useRouter()

  useEffect(() => {
    const fetchSubmission = async () => {
      const { id } = await params
      setLoading(true)
      const { data, error } = await supabase.from('submissions').select('*').eq('id', id).single()
      setSubmission(data)
      setLoading(false)
    }
    fetchSubmission()
  }, [params])

  if (loading) {
    return <div className="py-12 text-center">Loading...</div>
  }

  if (!submission) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-lg font-medium">Submission not found</p>
        <Button variant="outline" className="mt-4 bg-transparent" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    )
  }

  const Icon = typeIcons[submission.type]

  const handleApprove = async () => {
    setIsApproving(true)
    try {
      const { id, title, description, program, year, semester, file_url, type, user_id } = submission;
      
      // 1. Download the submitted PDF file from the 'materials' bucket
      const { data: fileData, error: downloadError } = await supabase.storage
        .from('materials')
        .download(`submissions/${file_url}`);

      if (downloadError) throw new Error(`File download failed: ${downloadError.message}`);
      
      const file = new File([fileData], file_url, { type: 'application/pdf' });

      // 2. Generate thumbnail from the file
      let cover_thumbnail_url = null;
      try {
        const { generatePdfThumbnail } = await import('@/lib/pdf-thumbnail');
        const thumbnailBlob = await generatePdfThumbnail(file, 800);
        const thumbFileName = `${Date.now()}-${file_url.replace(/\.[^/.]+$/, "")}-thumb.png`;
        const thumbPath = `thumbnails/${thumbFileName}`;
        
        const { error: thumbError } = await supabase.storage
          .from('materials')
          .upload(thumbPath, thumbnailBlob, { contentType: 'image/png' });
        
        if (thumbError) {
          console.warn('Thumbnail upload failed:', thumbError.message);
        } else {
          cover_thumbnail_url = thumbPath; // Save the path, not a URL
        }
      } catch (err) {
        console.warn('Thumbnail generation failed:', err);
      }

      // 3. Insert the new material into the 'materials' table
      const { error: insertError } = await supabase.from('materials').insert({
        title,
        description,
        program,
        year,
        semester,
        type,
        storage_path: `submissions/${file_url}`, // Use the existing path in submissions
        cover_thumbnail_url,
        downloads: 0,
        uploader_id: user_id, // Link to the original submitter
        status: 'approved', // Set status for the new material
      });

      if (insertError) throw new Error(`Material creation failed: ${insertError.message}`);

      // 4. Update the original submission's status
      const { error: updateError } = await supabase.from('submissions').update({
        status: 'approved',
        buyout_price: Number(buyoutPrice),
        reviewed_at: new Date().toISOString(),
        rejection_reason: null,
      }).eq('id', id);

      if (updateError) throw new Error(`Submission status update failed: ${updateError.message}`);

      router.push("/admin/submissions?approved=true");

    } catch (error) {
      // Basic error handling
      if (error instanceof Error) {
        alert(`An error occurred: ${error.message}`);
      }
    } finally {
      setIsApproving(false);
    }
  }

  const handleReject = async () => {
    setIsRejecting(true)
    const { id } = submission
    await supabase.from('submissions').update({
      status: 'rejected',
      rejection_reason: rejectionReason,
      reviewed_at: new Date().toISOString(),
      buyout_price: null
    }).eq('id', id)
    setIsRejecting(false)
    router.push("/admin/submissions?rejected=true")
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="-ml-2">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Submissions
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{submission.title}</CardTitle>
                    <CardDescription>Submitted by {submission.sellerName}</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary">Pending Review</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-2 font-semibold">Description</h3>
                <p className="text-muted-foreground">{submission.description}</p>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">{typeLabels[submission.type]}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Program</p>
                  <p className="font-medium">{submission.program}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Target Year</p>
                  <p className="font-medium">Year {submission.year}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Target Semester</p>
                  <p className="font-medium">Semester {submission.semester}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Submitted</p>
                  <p className="font-medium">{new Date(submission.submittedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Document Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-[4/3] w-full rounded-lg bg-muted">
                {submission.file_url ? (
                  <PdfViewer bucket="materials" path={`submissions/${submission.file_url}`} />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">No document submitted</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Review Actions</CardTitle>
              <CardDescription>Approve or reject this submission</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Approve Dialog */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-full" size="lg">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve & Purchase
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Approve Submission</DialogTitle>
                    <DialogDescription>
                      Set the buyout price for this material. The seller will receive this amount via mobile money.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="buyout-price">Buyout Price (ZMW)</Label>
                      <Input
                        id="buyout-price"
                        type="number"
                        value={buyoutPrice}
                        onChange={(e) => setBuyoutPrice(e.target.value)}
                      />
                    </div>
                    <div className="rounded-lg bg-muted p-3 text-sm">
                      <p className="font-medium">This will:</p>
                      <ul className="mt-2 space-y-1 text-muted-foreground">
                        <li>- Publish the material to the library</li>
                        <li>- Send {buyoutPrice} ZMW to the seller</li>
                        <li>- Transfer ownership to Zam Nurse</li>
                      </ul>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleApprove} disabled={isApproving}>
                      {isApproving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Confirm Approval
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Reject Dialog */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full bg-transparent" size="lg">
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reject Submission</DialogTitle>
                    <DialogDescription>Provide a reason for rejecting this submission.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="rejection-reason">Reason</Label>
                      <Textarea
                        id="rejection-reason"
                        placeholder="e.g., Contains outdated information, poor quality scans..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="destructive" onClick={handleReject} disabled={isRejecting || !rejectionReason}>
                      {isRejecting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Confirm Rejection
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Seller Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{submission.sellerName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Previous Submissions</p>
                <p className="font-medium">3 approved</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="font-medium">October 2024</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
