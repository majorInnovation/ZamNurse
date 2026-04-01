"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, FileUp, Info, Loader2, Upload } from "lucide-react"
import Link from "next/link"

import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/auth-context"
import { ACADEMIC_SEMESTERS, ACADEMIC_YEARS, MATERIAL_TYPES, PAYMENT_METHODS } from "@/lib/constants"
import { NURSING_PROGRAMS } from "@/lib/nursingPrograms"


export default function SubmitMaterialPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    type: "",
    category: "",
    description: "",
    program: "",
    year: "",
    semester: "",
    phone: "",
    paymentMethod: "",
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!user || !file) {
      alert("You must be logged in and select a file.");
      setIsLoading(false);
      return;
    }

    // 1. Generate thumbnail from PDF first page
    let thumbnailUrl = null;
    try {
      const { generatePdfThumbnail } = await import('@/lib/pdf-thumbnail');
      const thumbnailBlob = await generatePdfThumbnail(file, 800);
      const thumbFileName = `${user.id}-${Date.now()}-thumb.png`;
      const thumbPath = `thumbnails/${thumbFileName}`;
      const { data: thumbUpload, error: thumbError } = await supabase.storage
        .from('materials')
        .upload(thumbPath, thumbnailBlob, { contentType: 'image/png' });
      if (thumbError) {
        console.warn('Thumbnail upload failed:', thumbError.message);
      } else {
        thumbnailUrl = thumbPath;
      }
    } catch (err) {
      console.warn('Thumbnail generation failed:', err);
    }

    // 2. Upload file to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const filePath = `submissions/${fileName}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('materials')
      .upload(filePath, file);
    if (uploadError) {
      alert('File upload failed: ' + uploadError.message);
      setIsLoading(false);
      return;
    }
    // Only save the filename for preview compatibility
    const fileUrl = fileName;

    // 3. Create submission in Supabase (add cover_thumbnail_url)
    const { error: insertError } = await supabase.from('submissions').insert({
      user_id: user.id,
      title: formData.title,
      type: formData.type, 
      description: formData.description,
      program: formData.program,
      year: Number(formData.year),
      semester: Number(formData.semester),
      file_url: fileUrl,
      cover_thumbnail_url: thumbnailUrl,
      phone: formData.phone,
      payment_method: formData.paymentMethod,
      status: 'pending',
      submitted_at: new Date().toISOString(),
      seller_name: user.name || user.email,
    });
    if (insertError) {
      alert('Submission failed: ' + insertError.message);
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
    setIsSuccess(true);
  }  

  if (isSuccess) {
    return (
      <div className="flex min-h-[calc(100vh-10rem)] flex-col items-center justify-center text-center">
        <CheckCircle className="mb-4 h-16 w-16 text-green-500" />
        <h1 className="mb-2 text-3xl font-bold">Material Submitted Successfully</h1>
        <p className="mb-6 max-w-md text-muted-foreground">
          Thank you for your contribution! Your material is now pending review. This process typically takes up to 48
          hours during business days (Monday - Friday). You will be notified once the review is complete.
        </p>
        <Link href="/dashboard">
          <Button>Proceed to Dashboard</Button>
        </Link>
      </div>
    )
  }

  return (
      <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Submit Material</h1>
        <p className="text-muted-foreground">Upload your nursing study materials for review</p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Once your material is approved, you will receive a one-time payment via mobile money. The material will become
          property of Zam Nurse.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Material Details</CardTitle>
          <CardDescription>Provide information about your submission</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Fundamentals of Nursing Practice"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Material Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {MATERIAL_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your material, what topics it covers, and who it's best suited for..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="program">Program</Label>
              <Select
                value={formData.program}
                onValueChange={(value) => setFormData({ ...formData, program: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select program" />
                </SelectTrigger>
                <SelectContent>
                  {NURSING_PROGRAMS.map((category) => (
                    <SelectGroup key={category.category}>
                      <SelectLabel>{category.category}</SelectLabel>
                      {category.programs.map((prog) => (
                        <SelectItem key={prog.value} value={prog.value}>
                          {prog.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="year">Target Year</Label>
                <Select
                  value={formData.year}
                  onValueChange={(value) => setFormData({ ...formData, year: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACADEMIC_YEARS.map((year) => (
                        <SelectItem key={year.value} value={year.value}>
                            {year.label}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="semester">Target Semester</Label>
                <Select
                  value={formData.semester}
                  onValueChange={(value) => setFormData({ ...formData, semester: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Semester" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACADEMIC_SEMESTERS.map((semester) => (
                        <SelectItem key={semester.value} value={semester.value}>
                            {semester.label}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number (for payment)</Label>
              <Input
                id="phone"
                placeholder="e.g., 097XXXXXXXX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                        {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Upload PDF</Label>
              <div className="rounded-lg border-2 border-dashed p-6">
                {file ? (
                  <div className="flex items-center gap-3">
                    <FileUp className="h-8 w-8 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={() => setFile(null)}>
                      Remove
                    </Button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-2">
                    <Upload className="h-10 w-10 text-muted-foreground" />
                    <span className="font-medium">Click to upload PDF</span>
                    <span className="text-sm text-muted-foreground">Maximum file size: 50MB</span>
                    <input type="file" accept=".pdf" className="hidden" onChange={handleFileChange} required />
                  </label>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-muted p-4">
              <h4 className="mb-2 font-medium">Submission Guidelines</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>- Materials must be original or you must have rights to distribute</li>
                <li>- Content should be accurate and up-to-date</li>
                <li>- Past papers should include model answers when possible</li>
                <li>- Review typically takes 2-5 business days</li>
              </ul>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isLoading || !file || !formData.title || !formData.type}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <FileUp className="mr-2 h-4 w-4" />
                  Submit for Review
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
        )
}
