"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getSecurePdf } from "@/lib/secure-offline-storage";
import { SecurePdfViewer } from "@/components/secure-pdf-viewer";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle } from "lucide-react";

export default function SecurePdfViewPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchPdf = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getSecurePdf(id);
        if (result && result.data) {
          setPdfData(result.data);
        } else {
          setError("Could not load the secure document. It may be missing or corrupted.");
        }
      } catch (err) {
        console.error("Failed to fetch secure PDF:", err);
        setError("An unexpected error occurred while trying to load the document.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPdf();
  }, [id]);

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col h-screen">
      <header className="flex items-center justify-between p-2 border-b">
        <Button variant="outline" onClick={() => router.back()}>
          Back
        </Button>
        <h1 className="text-lg font-semibold">Secure Document Viewer</h1>
        <div className="w-20" />
      </header>

      <main className="flex-1 overflow-auto">
        {isLoading && (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading Document...</span>
          </div>
        )}
        {error && (
          <div className="flex flex-col items-center justify-center h-full text-destructive">
            <AlertTriangle className="h-8 w-8 mb-2" />
            <p className="font-semibold">Error</p>
            <p>{error}</p>
          </div>
        )}
        {pdfData && !isLoading && !error && (
          <SecurePdfViewer pdfData={pdfData} />
        )}
      </main>
    </div>
  );
}
