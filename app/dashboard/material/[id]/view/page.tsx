"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, AlertTriangle, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SecurePdfViewer } from "@/components/secure-pdf-viewer";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

export default function SecureMaterialViewPage() {
  const router = useRouter();
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
  
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [materialTitle, setMaterialTitle] = useState<string>("");

  const id = params?.id as string;

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }
    
    // Immediately check subscription status
    if (user.subscriptionStatus !== 'active') {
      setError("You need an active subscription to view this material.");
      setLoading(false);
      return;
    }
    
    if (!id) {
      setError("Material ID is missing.");
      setLoading(false);
      return;
    }

    const fetchAndLoadPdf = async () => {
      setLoading(true);
      setError(null);

      try {
        const { data: material, error: metaError } = await supabase
          .from("materials")
          .select("storage_path, title")
          .eq("id", id)
          .single();

        if (metaError || !material) {
          throw new Error(metaError?.message || "Material not found.");
        }
        
        setMaterialTitle(material.title);

        const { data: blobData, error: downloadError } = await supabase.storage
          .from("materials")
          .download(material.storage_path);

        if (downloadError || !blobData) {
          throw new Error(downloadError?.message || "Failed to download PDF.");
        }

        const arrayBuffer = await blobData.arrayBuffer();
        setPdfData(new Uint8Array(arrayBuffer));

      } catch (err: any) {
        console.error("Error loading material:", err);
        setError(err.message || "An unknown error occurred.");
      } finally {
        setLoading(false);
      }
    };

    fetchAndLoadPdf();
  }, [id, user, authLoading, router]);

  const renderError = () => {
    if (!error) return null;

    const isSubscriptionError = error.includes("subscription");

    return (
      <div className="flex flex-col items-center justify-center h-full text-red-600 p-4">
        <AlertTriangle className="h-10 w-10 mb-4" />
        <h2 className="text-xl font-bold mb-2 text-center">
          {isSubscriptionError ? "Subscription Required" : "Error"}
        </h2>
        <p className="text-center max-w-md">{error}</p>
        {isSubscriptionError ? (
            <Link href="/subscribe" passHref>
                <Button variant="default" className="mt-6">
                    <ShieldCheck className="mr-2 h-4 w-4"/>
                    View Subscription Options
                </Button>
            </Link>
        ) : (
            <Button variant="outline" className="mt-6" onClick={() => router.back()}>
                Go Back
            </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-800">
      <header className="flex-shrink-0 bg-white dark:bg-gray-900 shadow z-20">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <h1 className="text-lg font-semibold truncate text-gray-800 dark:text-gray-200" title={materialTitle}>
            {materialTitle || "Loading..."}
          </h1>
          <div className="w-24"></div> {/* Spacer */}
        </div>
      </header>

      <main className="flex-grow overflow-hidden bg-gray-200 dark:bg-gray-700">
        {loading && (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-lg">Loading Secure Document...</span>
          </div>
        )}

        {error && renderError()}

        {!loading && !error && pdfData && (
          <div className="h-full w-full">
            <SecurePdfViewer pdfData={pdfData} />
          </div>
        )}
      </main>
    </div>
  );
}
