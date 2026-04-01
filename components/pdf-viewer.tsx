"use client";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

interface PdfViewerProps {
  bucket?: string;
  path?: string; // e.g. 'pdfs/filename.pdf'
  blob?: Blob; // For offline/cached PDFs
  isPublic?: boolean; // set true if bucket is public
  fullscreen?: boolean;
}

export function PdfViewer({ bucket, path, blob, isPublic = false, fullscreen = false }: PdfViewerProps) {
  const [pdfUrl, setPdfUrl] = useState("");
  const [error, setError] = useState("");
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function getUrl() {
      setError("");
      setPdfUrl("");
      // revoke previous object URL if any
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      try {
        // Handle blob prop (for offline PDFs)
        if (blob) {
          const url = URL.createObjectURL(blob);
          objectUrlRef.current = url;
          if (!mounted) return;
          setPdfUrl(url);
          return;
        }

        // Handle Supabase storage paths
        if (!bucket || !path) {
          throw new Error("Either blob or both bucket and path must be provided");
        }

        if (isPublic) {
          const { data } = supabase.storage.from(bucket).getPublicUrl(path);
          const publicUrl = (data as any)?.publicUrl || (data as any)?.public_url;
          if (!publicUrl) throw new Error("Public URL not available");
          if (!mounted) return;
          setPdfUrl(publicUrl);
          return;
        }

        // Try signed URL (works for private buckets when allowed)
        const { data: signedData, error: signedErr } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60);
        if (!signedErr && signedData) {
          const signedUrl = (signedData as any).signedUrl || (signedData as any).signedURL || (signedData as any).signed_url;
          if (signedUrl) {
            if (!mounted) return;
            setPdfUrl(signedUrl);
            return;
          }
        }

        // Fallback: download file as blob and create object URL (works around CORS/iframe issues)
        const { data: downloadData, error: downloadErr } = await supabase.storage.from(bucket).download(path);
        if (downloadErr || !downloadData) throw downloadErr || new Error("Failed to download file");
        const url = URL.createObjectURL(downloadData);
        objectUrlRef.current = url;
        if (!mounted) return;
        setPdfUrl(url);
      } catch (err: any) {
        setError(err?.message || "Failed to load PDF");
      }
    }

    getUrl();

    return () => {
      mounted = false;
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [blob, bucket, path, isPublic, fullscreen]);

  if (error) return <div className="text-red-500">{error}</div>;
  if (!pdfUrl) return <div>Loading PDF...</div>;

  return (
    <iframe
      src={pdfUrl}
      width="100%"
      height={fullscreen ? "100%" : "600px"}
      title="PDF Preview"
      style={{ border: 0, minHeight: fullscreen ? "100vh" : undefined }}
      allow="autoplay; fullscreen"
    />
  );
}
// ...existing code (no changes needed, PdfViewer uses only the path prop)...
