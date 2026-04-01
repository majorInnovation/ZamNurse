
"use client";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";

// Use a stable and valid CDN for the pdf.js worker
GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js`;

export async function generatePdfThumbnail(file: File, width = 300): Promise<Blob> {
  // Read file as ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 1 });
  // Calculate scale to fit width
  const scale = width / viewport.width;
  const scaledViewport = page.getViewport({ scale });

  // Create canvas
  const canvas = document.createElement("canvas");
  canvas.width = scaledViewport.width;
  canvas.height = scaledViewport.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not get canvas context");

  // Render PDF page into canvas context
  await page.render({ canvasContext: context, viewport: scaledViewport }).promise;

  // Convert canvas to Blob (PNG)
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to create thumbnail blob"));
    }, "image/png");
  });
}
