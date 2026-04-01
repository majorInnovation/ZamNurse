"use client"


import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { BookOpen, CheckCircle, Download, FileText, StickyNote, ImageOff } from "lucide-react"

// Inline Material type for type safety (replace with DB type if available)
type Material = {
  id: string;
  title: string;
  type: "book" | "past_paper" | "notes";
  description: string;
  program: string;
  year: number;
  semester: number;
  institution?: string;
  verified: boolean;
  sellerId: string;
  sellerName: string;
  fileUrl?: string;
  previewUrl?: string;
  cover_thumbnail_url?: string;
  file_url?: string;
  createdAt: string;
  downloads: number;
  category: string;
};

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

interface MaterialCardProps {
  material: Material
}

export function MaterialCard({ material }: MaterialCardProps) {
  const Icon = typeIcons[material.type];
  // Build thumbnail URL if present
  const thumbnailPath = material.cover_thumbnail_url
    ? material.cover_thumbnail_url.startsWith('thumbnails/')
      ? material.cover_thumbnail_url
      : `thumbnails/${material.cover_thumbnail_url}`
    : null;
  const thumbnailUrl = thumbnailPath
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/materials/${thumbnailPath}`
    : null;

  return (
    <Link href={`/dashboard/material/${material.id}`}>
      <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnailUrl}
              alt={material.title}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-muted-foreground">
              <ImageOff className="mb-1 h-8 w-8" />
              <span className="text-xs">No Preview</span>
            </div>
          )}
          {material.verified && (
            <Badge variant="secondary" className="absolute right-2 top-2 gap-1">
              <CheckCircle className="h-3 w-3" />
              Verified
            </Badge>
          )}
        </div>
        <CardContent className="flex-1 p-4">
          <div className="mb-2 flex flex-wrap gap-1">
            <Badge variant="outline" className="text-xs">{typeLabels[material.type]}</Badge>
            <Badge variant="outline" className="text-xs">Year {material.year}</Badge>
            <Badge variant="outline" className="text-xs">Sem {material.semester}</Badge>
          </div>
          <h3 className="mb-1 line-clamp-2 font-semibold group-hover:text-primary">{material.title}</h3>
          <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{material.description}</p>
        </CardContent>
        <CardFooter className="border-t px-4 py-3">
          <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
            <span>{material.program}</span>
            <span className="flex items-center gap-1">
              <Download className="h-3 w-3" />
              {material.downloads}
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
