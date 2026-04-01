"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Eye, FileText, StickyNote, Trash2, X } from "lucide-react"
import {
  getAllSecurePdfMetadata,
  removeSecurePdf,
} from "@/lib/secure-offline-storage"

const typeIcons = {
  book: BookOpen,
  past_paper: FileText,
  notes: StickyNote,
}
export default function DownloadsPage() {
  const router = useRouter()
  const [downloads, setDownloads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    setLoading(true);
    setError("");

    getAllSecurePdfMetadata()
      .then((materials) => {
        if (materials.length > 0) {
          setDownloads(materials);
        } else {
          setDownloads([]);
        }
      })
      .catch((e) => {
        console.error("Error loading materials:", e);
        setError("Failed to read offline downloads");
        setDownloads([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (id: string) => {
    try {
      await removeSecurePdf(id);
      setDownloads(downloads.filter((d) => d.id !== id));
    } catch (e) {
      alert("Failed to remove download");
    }
  }
  const handleView = (id: string) => {
    router.push(`/dashboard/downloads/view/${id}`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">My Downloads</h1>
        <p className="text-muted-foreground">View your offline materials</p>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading downloads...</div>
      ) : error ? (
        <div className="text-center py-8 text-red-500">{error}</div>
      ) : downloads.length > 0 ? (
        <div className="space-y-3">
          {downloads.map((material) => {
            const Icon = typeIcons[material.type] || BookOpen
            const downloadedAt = material.downloadedAt ? new Date(material.downloadedAt).toLocaleDateString() : 'Unknown'
            return (
              <Card key={material.id} className="hover:bg-muted/50 transition-colors">
                <CardContent className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium line-clamp-1">{material.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {material.program} • Downloaded {downloadedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleView(material.id)}
                      className="gap-1"
                    >
                      <Eye className="h-4 w-4" />
                      <span className="hidden sm:inline">View</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleRemove(material.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
          <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg font-medium">No downloads yet</p>
          <p className="text-sm text-muted-foreground">Download materials to access them offline</p>
        </div>
      )}
    </div>
  )
}
