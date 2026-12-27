export async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();
  return pdfjs;
}

export async function renderPdfPageToCanvas(
  file: File,
  pageNumber: number,
  scale = 1.5
): Promise<{ canvas: HTMLCanvasElement; numPages: number; width: number; height: number }> {
  const pdfjs = await getPdfJs();
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const clamped = Math.max(1, Math.min(pageNumber, doc.numPages));
  const page = await doc.getPage(clamped);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  await page.render({ canvasContext: ctx, viewport }).promise;
  return {
    canvas,
    numPages: doc.numPages,
    width: canvas.width,
    height: canvas.height,
  };
}
