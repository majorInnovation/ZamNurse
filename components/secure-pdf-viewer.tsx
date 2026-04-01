"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { Loader2, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

// The worker is configured to be served from the public directory.
// This is to prevent issues with browser tracking prevention blocking
// the worker from being loaded from a CDN like unpkg.
pdfjsLib.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.js`;

interface SecurePdfViewerProps {
  pdfData: Uint8Array;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 3.0;
const SCALE_STEP = 0.2;
const DEFAULT_SCALE = 1.5;

export function SecurePdfViewer({ pdfData }: SecurePdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [scale, setScale] = useState(DEFAULT_SCALE);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isSave = (e.ctrlKey || e.metaKey) && e.key === 's';
      const isPrint = (e.ctrlKey || e.metaKey) && e.key === 'p';
      if (isSave || isPrint) {
        e.preventDefault();
        e.stopImmediatePropagation();
        alert("Saving and printing are disabled for this document.");
        return false;
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      return false;
    };

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('contextmenu', handleContextMenu, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('contextmenu', handleContextMenu, true);
    };
  }, []);

  const renderPdf = useCallback(async () => {
    if (!pdfDocRef.current || !containerRef.current) return;
    
    setIsLoading(true);
    containerRef.current.innerHTML = ""; // Clear existing canvases

    try {
      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdfDocRef.current.getPage(pageNum);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) continue;

        canvas.height = viewport.height;
        canvas.width = viewport.width;
        canvas.className = "mb-4 max-w-full h-auto shadow-md mx-auto";

        containerRef.current.appendChild(canvas);

        await page.render({ canvasContext: context, viewport }).promise;
      }
    } catch (err) {
      console.error("Error rendering PDF pages:", err);
    } finally {
      setIsLoading(false);
    }
  }, [numPages, scale]);

  useEffect(() => {
    const loadPdf = async () => {
      setIsLoading(true);
      try {
        const loadingTask = pdfjsLib.getDocument({ data: pdfData });
        const pdf = await loadingTask.promise;
        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);
        // The render is now triggered by the change in numPages
      } catch (err) {
        console.error("Error loading secure PDF:", err);
      }
      // Do not set loading to false here, let the render function do it
    };

    loadPdf();
  }, [pdfData]);

  useEffect(() => {
    if (numPages > 0) {
      renderPdf();
    }
  }, [numPages, renderPdf]);


  const zoomIn = () => setScale(s => Math.min(s + SCALE_STEP, MAX_SCALE));
  const zoomOut = () => setScale(s => Math.max(s - SCALE_STEP, MIN_SCALE));
  const resetZoom = () => setScale(DEFAULT_SCALE);

  return (
    <div className="relative flex flex-col items-center h-full overflow-hidden">
       <div className="sticky top-0 left-0 right-0 z-20 bg-background/80 backdrop-blur-sm p-2 flex justify-center items-center gap-2 border-b">
         <Button onClick={zoomOut} variant="outline" size="sm" disabled={scale <= MIN_SCALE}>
           <ZoomOut className="h-4 w-4" />
           <span className="sr-only">Zoom Out</span>
         </Button>
         <Button onClick={zoomIn} variant="outline" size="sm" disabled={scale >= MAX_SCALE}>
           <ZoomIn className="h-4 w-4" />
           <span className="sr-only">Zoom In</span>
         </Button>
         <Button onClick={resetZoom} variant="outline" size="sm" disabled={scale === DEFAULT_SCALE}>
           <RotateCcw className="h-4 w-4" />
           <span className="sr-only">Reset Zoom</span>
         </Button>
         <span className="text-sm font-medium">{Math.round(scale * 100)}%</span>
       </div>
       
      <div className="flex-grow w-full overflow-auto p-2">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <span className="ml-2 font-medium">Decrypting & Rendering Secure Document...</span>
          </div>
        )}
        <div ref={containerRef} className="secure-viewer-container w-full" />
      </div>
    </div>
  );
}