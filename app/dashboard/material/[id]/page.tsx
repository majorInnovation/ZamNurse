"use client"

import React, { useState, useEffect } from "react"
import { Dialog } from "@/components/ui/dialog"
import { DialogContent } from "@/components/ui/dialog"
import { PdfViewer } from "@/components/pdf-viewer"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeft,
  BookOpen,
  BookmarkPlus,
  CheckCircle,
  Download,
  Eye,
  FileText,
  Loader2,
  Lock,
  StickyNote,
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/auth-context"
import { storeSecurePdf, securePdfExists } from "@/lib/secure-offline-storage"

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


export default function MaterialDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // All hooks must be called unconditionally at the top
  const [material, setMaterial] = useState<any | null>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [offlineAvailable, setOfflineAvailable] = useState(false);
  const [offlineLoading, setOfflineLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const fetchMaterial = async () => {
      setLoading(true);
      const { id } = await params;
      const { data, error } = await supabase.from('materials').select('*').eq('id', id).single();
      setMaterial(data);
      if (data && data.program) {
        const { data: relatedData } = await supabase
          .from('materials')
          .select('*')
          .eq('program', data.program)
          .neq('id', id)
          .limit(3);
        setRelated(relatedData || []);
      }
      setLoading(false);
    };
    fetchMaterial();
  }, [params]);

  type MaterialType = keyof typeof typeIcons;
  const isSubscribed = user?.subscriptionStatus === "active";

  // Check if offline PDF is available
  useEffect(() => {
    if (!material?.id) return;
    if (user) {
      const checkSaved = async () => {
        const { data, error } = await supabase
          .from("saved_materials")
          .select("id")
          .eq("user_id", user.id)
          .eq("material_id", material.id)
          .maybeSingle();

        if (data && !error) {
          setIsSaved(true);
        }
      };
      checkSaved();
    }

    securePdfExists(material.id).then(exists => {
      setOfflineAvailable(exists);
    });
  }, [material?.id, user]);

  async function handleOfflineDownload() {
    setOfflineLoading(true);
    try {
      const { data, error } = await supabase.storage.from("materials").download(material.storage_path);
      if (error || !data) throw error || new Error("Download failed");
      
      // Store both PDF and metadata
      const metadata = {
        id: material.id,
        title: material.title,
        program: material.program,
        year: material.year,
        type: material.type,
        description: material.description,
        author: material.author,
        downloadedAt: new Date().toISOString(),
      };
      await storeSecurePdf(material.id, data, metadata);
      setOfflineAvailable(true);
      alert("Material saved securely for offline use in the app.");
    } catch (e) {
      alert("Failed to save for offline use.");
    }
    setOfflineLoading(false);
  }

  const handleToggleSave = async () => {
    if (!user || !material) {
      alert("You must be logged in to save materials.");
      return;
    }
    setIsSaving(true);
    if (isSaved) {
      // Unsave
      const { error } = await supabase
        .from("saved_materials")
        .delete()
        .eq("user_id", user.id)
        .eq("material_id", material.id);
      if (error) {
        console.error("Error unsaving material:", error);
        alert("Failed to unsave material.");
      } else {
        setIsSaved(false);
      }
    } else {
      // Save
      const { error } = await supabase
        .from("saved_materials")
        .insert({ user_id: user.id, material_id: material.id });
      if (error) {
        console.error("Error saving material:", error);
        alert("Failed to save material.");
      } else {
        setIsSaved(true);
      }
    }
    setIsSaving(false);
  };

  if (loading) {
    return <div className="py-12 text-center">Loading...</div>;
  }

  if (!material) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-lg font-medium">Material not found</p>
        <Button variant="outline" className="mt-4 bg-transparent" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  const Icon = typeIcons[(material.type as MaterialType)];
  const thumbnailPath = material.cover_thumbnail_url
    ? material.cover_thumbnail_url.startsWith('thumbnails/')
      ? material.cover_thumbnail_url
      : `thumbnails/${material.cover_thumbnail_url}`
    : null;
  const thumbnailUrl = thumbnailPath
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/materials/${thumbnailPath}`
    : null;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="-ml-2">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="grid gap-6 p-6 md:grid-cols-3">
              <div className="md:col-span-1">
                <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-muted">
                  {thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbnailUrl} alt={material.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center text-muted-foreground">
                      <Icon className="h-12 w-12" />
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-4 md:col-span-2">
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-2xl font-bold lg:text-3xl">{material.title}</h1>
                  {material.verified && (
                    <Badge className="ml-4 shrink-0 gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Verified
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">{typeLabels[material.type as MaterialType]}</Badge>
                  <Badge variant="outline">{material.program}</Badge>
                  <Badge variant="outline">Year {material.year}</Badge>
                  <Badge variant="outline">Semester {material.semester}</Badge>
                  {material.institution && <Badge variant="secondary">{material.institution}</Badge>}
                </div>
                <p className="text-muted-foreground">{material.description}</p>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Contributed by</p>
                    <p className="font-medium">{material.sellerName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Added on</p>
                    <MaterialDate date={material.createdAt} />
                  </div>
                  <div>
                    <p className="text-muted-foreground">Downloads</p>
                    <p className="font-medium">{material.downloads?.toLocaleString?.() ?? material.downloads ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Category</p>
                    <p className="font-medium capitalize">{material.category}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* View/Download Section */}
          <Card className="mt-6">
            <CardContent className="p-6 flex flex-col items-center gap-4">
              <h2 className="mb-4 text-lg font-semibold">Material Actions</h2>
              <div className="flex gap-4">
                <Button size="lg" onClick={() => router.push(`/dashboard/material/${material.id}/view`)}>
                  View
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    if (!isSubscribed) {
                      router.push('/subscribe');
                    } else {
                      handleOfflineDownload();
                    }
                  }}
                  disabled={offlineLoading || (isSubscribed && offlineAvailable)}
                >
                  {isSubscribed
                    ? (offlineAvailable ? "Available Offline" : offlineLoading ? "Saving..." : "Download for Offline Use")
                    : "Download (Subscribe)"}
                </Button>
              </div>
              {!isSubscribed && (
                <p className="text-xs text-muted-foreground mt-2">Subscribe to download this material for offline use.</p>
              )}
            </CardContent>
          </Card>
        </div>
        {/* Sidebar and Related Materials */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-3">
                {isSubscribed ? (
                  <Button className="w-full" size="lg" onClick={handleOfflineDownload} disabled={offlineLoading || offlineAvailable}>
                    {offlineAvailable ? "Available Offline" : offlineLoading ? "Saving..." : "Download for Offline Use"}
                  </Button>
                ) : (
                  <>
                    <div className="rounded-lg bg-muted p-4 text-center">
                      <Lock className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                      <p className="font-medium">Subscribe to Access</p>
                      <p className="text-sm text-muted-foreground">Get unlimited downloads with a subscription</p>
                    </div>
                    <Link href="/subscribe">
                      <Button className="w-full" size="lg">
                        Subscribe Now
                      </Button>
                    </Link>
                  </>
                )}
                <Button variant={isSaved ? "secondary" : "outline"} className="w-full" onClick={handleToggleSave} disabled={isSaving}>
                  <BookmarkPlus className="mr-2 h-4 w-4" />
                  {isSaving ? "Saving..." : isSaved ? "Saved" : "Save for Later"}
                </Button>
              </div>
            </CardContent>
          </Card>
          {/* Related Materials */}
          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 font-semibold">Related Materials</h3>
              <div className="space-y-3">
                {related.map((m) => (
                  <Link
                    key={m.id}
                    href={`/dashboard/material/${m.id}`}
                    className="block rounded-lg border p-3 transition-colors hover:bg-muted"
                  >
                    <p className="line-clamp-1 text-sm font-medium">{m.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {typeLabels[(m.type as MaterialType)]} - Year {m.year}
                    </p>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Helper component for hydration-safe date formatting
function MaterialDate({ date }: { date: string | Date }): React.ReactElement {
  const [formatted, setFormatted] = useState("");
  useEffect(() => {
    if (date) setFormatted(new Date(date).toLocaleDateString());
  }, [date]);
  return <p className="font-medium">{formatted}</p>;
}
