"use client"

import { useState, useEffect } from "react"
// import { useAuth } from "@/lib/auth-context"
import { supabase } from "@/lib/supabase"
import { Card, CardContent } from "@/components/ui/card"
// Badge import removed (category not in schema)
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"


import { PdfViewer } from "@/components/pdf-viewer"
import { BookOpen, FileText, MoreVertical, Search, StickyNote } from "lucide-react"

export default function AdminMaterialsPage() {
  // const { user } = useAuth();
  const [editMaterial, setEditMaterial] = useState<any | null>(null)
  const [editForm, setEditForm] = useState<any>({})
  const [editError, setEditError] = useState("")
  const [editLoading, setEditLoading] = useState(false)

  const handleEditClick = (material: any) => {
    setEditMaterial(material)
    setEditForm({ ...material })
    setEditError("")
  }

  const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value })
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setEditLoading(true)
    setEditError("")
    const { id, ...fields } = editForm
    const { error } = await supabase.from('materials').update(fields).eq('id', id)
    setEditLoading(false)
    if (error) {
      setEditError(error.message)
    } else {
      setEditMaterial(null)
      fetchMaterials()
    }
  }

  const handleDeleteMaterial = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this material?")) return
    await supabase.from('materials').delete().eq('id', id)
    fetchMaterials()
  }

  const handleApproveMaterial = async (id: number) => {
    await supabase.from('materials').update({ status: 'approved' }).eq('id', id)
    fetchMaterials()
  }

  const handleRejectMaterial = async (id: number) => {
    await supabase.from('materials').update({ status: 'rejected' }).eq('id', id)
    fetchMaterials()
  }

  const typeIcons = {
    book: BookOpen,
    past_paper: FileText,
    notes: StickyNote,
  }

  // DEBUG: List files in Supabase storage bucket on mount (development only)
  useEffect(() => {
    if (typeof window !== "undefined" && import.meta && import.meta.env && import.meta.env.DEV) {
      supabase.storage.from("materials").list("").then(({ data, error }) => {
        // eslint-disable-next-line no-console
        console.log("STORAGE FILES:", data, "ERROR:", error);
      });
    }
  }, []);
  const [search, setSearch] = useState("")
  const [materials, setMaterials] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: "",
    program: "",
    year: "",
    semester: "",
    type: "book",
    description: "",
    storage_path: "",
  })
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [fetchError, setFetchError] = useState("")

  const fetchMaterials = async () => {
    setLoading(true)
    setFetchError("")
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      setFetchError(error.message)
      setMaterials([])
    } else {
      setMaterials(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchMaterials()
  }, [])

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    } else {
      setFile(null)
    }
  }

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.title || !form.program || !form.year || !form.semester || !form.type) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!file) {
      setError("Please attach a file.");
      return;
    }
    setSubmitting(true);
    // Sanitize file name: replace spaces and special characters with underscores
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileName = `${Date.now()}_${safeName}`;

    // 1. Generate thumbnail from PDF first page
    let thumbnailUrl = null;
    try {
      const { generatePdfThumbnail } = await import('@/lib/pdf-thumbnail');
      const thumbnailBlob = await generatePdfThumbnail(file, 800);
      const thumbFileName = `${Date.now()}_${safeName.replace(/\.[^.]+$/, '')}_thumb.png`;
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
    const { data: uploadData, error: uploadError } = await supabase.storage.from('materials').upload(fileName, file);
    if (uploadError) {
      setSubmitting(false);
      setError("File upload failed: " + uploadError.message);
      return;
    }
    // Store only the storage path (fileName) in storage_path
    const { data: insertData, error: insertError } = await supabase.from('materials').insert([
      {
        ...form,
        year: Number(form.year),
        semester: Number(form.semester),
        downloads: 0,
        storage_path: fileName,
        cover_thumbnail_url: thumbnailUrl,
        // uploader_id: user?.id, // use uploader_id for RLS compliance
      },
    ]);
    if (insertError) {
      console.error('Material insert error:', insertError);
    } else {
      console.log('Material insert success:', insertData);
    }
    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
    } else {
      setShowForm(false)
      setForm({ title: "", program: "", year: "", semester: "", type: "book", description: "", storage_path: "" })
      setFile(null)
      fetchMaterials()
    }
  }

  const filteredMaterials = materials.filter(
    (m) =>
      m.title?.toLowerCase().includes(search.toLowerCase()) ||
      (m.program || '').toLowerCase().includes(search.toLowerCase())
  )

  return (

    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Materials</h1>
          <p className="text-muted-foreground">Manage published study materials</p>
        </div>
        <div className="flex gap-2 items-center">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search materials..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Cancel" : "Add Material"}
          </Button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAddMaterial} className="space-y-4 bg-muted/30 p-4 rounded-lg">
          {error && <div className="text-red-600 font-medium">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Title *</label>
              <Input name="title" value={form.title} onChange={handleFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Program *</label>
              <Input name="program" value={form.program} onChange={handleFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Year *</label>
              <Input name="year" type="number" value={form.year} onChange={handleFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Semester *</label>
              <Input name="semester" type="number" value={form.semester} onChange={handleFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Type *</label>
              <select name="type" value={form.type} onChange={handleFormChange} className="w-full border rounded px-2 py-2">
                <option value="book">Book</option>
                <option value="past_paper">Past Paper</option>
                <option value="notes">Notes</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Category *</label>
              {/* Category field removed to match schema */}
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleFormChange} className="w-full border rounded px-2 py-2" rows={3} />
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Attach Book (PDF, etc.) *</label>
              <input type="file" accept=".pdf,.doc,.docx,.epub" onChange={handleFileChange} className="w-full border rounded px-2 py-2" required />
            </div>
          </div>
          <Button type="submit" disabled={submitting}>{submitting ? "Uploading..." : "Submit"}</Button>
        </form>
      )}

      <div className="space-y-4">
        {loading ? (
          <div>Loading materials...</div>
        ) : fetchError ? (
          <div className="text-red-600 font-medium">Error: {fetchError}</div>
        ) : filteredMaterials.length === 0 ? (
          <div>No materials found.</div>
        ) : (
          filteredMaterials.map((material) => {
            const Icon = typeIcons[material.type] || BookOpen
            return (
              <Card key={material.id}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold">{material.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {material.program} - Year {material.year}, Sem {material.semester}
                      </p>
                    </div>
                    <div className="hidden items-center gap-4 sm:flex">
                      <div className="text-right">
                        <p className="font-medium">{material.downloads}</p>
                        <p className="text-xs text-muted-foreground">downloads</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditClick(material)}>Edit Material</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteMaterial(material.id)}>Remove</DropdownMenuItem>
                        {material.status === 'pending' && (
                          <>
                            <DropdownMenuItem onClick={() => handleApproveMaterial(material.id)}>Approve</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRejectMaterial(material.id)}>Reject</DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  {material.storage_path && (
                    <div className="mt-4">
                      <PdfViewer bucket="materials" path={material.storage_path} isPublic />
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
      {editMaterial && (
        <form onSubmit={handleEditSubmit} className="space-y-4 bg-muted/30 p-4 rounded-lg mt-6">
          <h2 className="text-xl font-bold">Edit Material</h2>
          {editError && <div className="text-red-600 font-medium">{editError}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Title *</label>
              <Input name="title" value={editForm.title} onChange={handleEditFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Program *</label>
              <Input name="program" value={editForm.program} onChange={handleEditFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Year *</label>
              <Input name="year" type="number" value={editForm.year} onChange={handleEditFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Semester *</label>
              <Input name="semester" type="number" value={editForm.semester} onChange={handleEditFormChange} required />
            </div>
            <div>
              <label className="block font-medium mb-1">Type *</label>
              <select name="type" value={editForm.type} onChange={handleEditFormChange} className="w-full border rounded px-2 py-2">
                <option value="book">Book</option>
                <option value="past_paper">Past Paper</option>
                <option value="notes">Notes</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Description</label>
              <textarea name="description" value={editForm.description} onChange={handleEditFormChange} className="w-full border rounded px-2 py-2" rows={3} />
            </div>
          </div>
          <Button type="submit" disabled={editLoading}>{editLoading ? "Saving..." : "Save Changes"}</Button>
          <Button type="button" variant="outline" className="ml-2" onClick={() => setEditMaterial(null)}>Cancel</Button>
        </form>
      )}
    </div>
  )
}
