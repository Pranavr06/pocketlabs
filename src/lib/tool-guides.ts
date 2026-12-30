export interface ToolGuide {
  steps: {
    title: string;
    detail: string;
  }[];
  engine: string;
}

export const TOOL_GUIDES: Record<string, ToolGuide> = {
  "ats-xray": {
    engine: "Parsed locally using pdfjs-dist text extraction & heuristic scoring",
    steps: [
      {
        title: "Upload your resume",
        detail: "Drop a PDF or plain-text resume. It is read directly in browser memory with zero uploads.",
      },
      {
        title: "Inspect reading order & layout",
        detail: "See the exact linear text stream an Applicant Tracking System extracts and spot broken multi-column merges.",
      },
      {
        title: "Match against a job description",
        detail: "Paste the target job description to highlight missing keywords and weak bullet points before applying.",
      },
    ],
  },
  "letter-formatter": {
    engine: "Formatted in browser DOM with CSS @page A4 print layout",
    steps: [
      {
        title: "Pick a template or start fresh",
        detail: "Choose formal leave requests, official applications, or informal personal letter layouts.",
      },
      {
        title: "Fill sender, recipient, and body",
        detail: "Edit fields on the left while watching the live A4 page update in real time.",
      },
      {
        title: "Print or save as PDF",
        detail: "Use Print / Save PDF to export a crisp, margin-accurate A4 document.",
      },
    ],
  },
  "pii-redactor": {
    engine: "Rendered and flattened onto HTML5 Canvas / pdf-lib",
    steps: [
      {
        title: "Load an image or PDF",
        detail: "Select a screenshot, ID scan, or PDF page containing sensitive phone numbers, emails, or addresses.",
      },
      {
        title: "Draw redaction boxes",
        detail: "Drag over sensitive regions to apply permanent solid blackout or heavy pixelation/blur.",
      },
      {
        title: "Export flattened output",
        detail: "Download the flattened image or PDF where underlying pixels/text are permanently obscured.",
      },
    ],
  },
  "pdf-preflight": {
    engine: "Analyzed client-side via pdfjs-dist pixel sampling & annotation parsing",
    steps: [
      {
        title: "Drop your PDF report",
        detail: "Load any assignment, thesis, or print-ready PDF directly in the browser.",
      },
      {
        title: "Review dimensions, links, and ink",
        detail: "Inspect page sizes, clickable hyperlink validity, and estimated ink coverage % per page.",
      },
      {
        title: "Fix issues before printing",
        detail: "Catch oversized pages, broken URLs, or heavy ink pages before heading to the print shop.",
      },
    ],
  },
  "pdf-scanner-studio": {
    engine: "Processed on HTML5 Canvas and assembled with pdf-lib",
    steps: [
      {
        title: "Capture or add photos",
        detail: "Snap notes with your phone camera or upload multiple page photos.",
      },
      {
        title: "Apply scan filters & rotate",
        detail: "Switch between crisp B&W, grayscale, or color-enhanced filters and fix page orientation.",
      },
      {
        title: "Export multi-page PDF",
        detail: "Reorder pages if needed and download a clean, compact PDF.",
      },
    ],
  },
  "pdf-images": {
    engine: "Converted locally using pdf-lib, pdfjs-dist, and JSZip",
    steps: [
      {
        title: "Choose conversion direction",
        detail: "Drop JPG/PNG/WebP images to build a PDF, or drop a PDF to extract its pages as PNGs.",
      },
      {
        title: "Arrange or configure pages",
        detail: "Order your images or choose export quality for PDF page rendering.",
      },
      {
        title: "Download PDF or ZIP",
        detail: "Save your combined PDF or a single ZIP archive containing every rendered PNG page.",
      },
    ],
  },
  "pdf-merge-split": {
    engine: "Manipulated losslessly in browser memory using pdf-lib",
    steps: [
      {
        title: "Add one or more PDFs",
        detail: "Drop multiple PDFs to merge them, or a single PDF to split out specific pages.",
      },
      {
        title: "Set order or page ranges",
        detail: "Drag files into sequence for merging, or enter ranges like 1-3, 5 to extract.",
      },
      {
        title: "Export the result",
        detail: "Generate and download your merged or split PDF immediately.",
      },
    ],
  },
  "pdf-organizer": {
    engine: "Reordered client-side using pdf-lib",
    steps: [
      {
        title: "Upload a PDF",
        detail: "Load the document whose pages you want to reorder or filter.",
      },
      {
        title: "Pick an operation",
        detail: "Reverse all pages, remove specific page numbers, or keep only odd/even pages for duplex printing.",
      },
      {
        title: "Download organized PDF",
        detail: "Save the updated PDF with your chosen page structure.",
      },
    ],
  },
  "pdf-compress": {
    engine: "Re-rendered via pdfjs-dist & rebuilt with pdf-lib",
    steps: [
      {
        title: "Drop an oversized PDF",
        detail: "Load any heavy PDF that exceeds college portal or email upload limits.",
      },
      {
        title: "Adjust quality & scale",
        detail: "Pick your target JPEG quality and resolution scale to balance readability and file size.",
      },
      {
        title: "Download smaller PDF",
        detail: "Compare original vs. compressed size and save the optimized file.",
      },
    ],
  },
  "pdf-sign": {
    engine: "Composited onto PDF pages using HTML5 Canvas & pdf-lib",
    steps: [
      {
        title: "Load your PDF",
        detail: "Open the form, letter, or contract you need to sign.",
      },
      {
        title: "Draw your signature",
        detail: "Sign smoothly with mouse, trackpad, or touch, then pick the target page and placement.",
      },
      {
        title: "Download signed PDF",
        detail: "Your signature is embedded directly into the PDF without leaving your device.",
      },
    ],
  },
  "pdf-presenter": {
    engine: "Rendered full-screen via pdfjs-dist & Browser Fullscreen API",
    steps: [
      {
        title: "Open a slide deck PDF",
        detail: "Drop any exported Keynote, PowerPoint, or Google Slides PDF.",
      },
      {
        title: "Enter presentation mode",
        detail: "Switch to full-screen view for distraction-free presenting.",
      },
      {
        title: "Navigate with keyboard",
        detail: "Use Left/Right arrow keys or on-screen controls to step through slides.",
      },
    ],
  },
  "pdf-rotate-watermark": {
    engine: "Transformed locally using pdf-lib",
    steps: [
      {
        title: "Upload your PDF",
        detail: "Select the document you want to rotate or stamp.",
      },
      {
        title: "Set rotation & watermark text",
        detail: "Choose 90°, 180°, or 270° rotation and optionally enter diagonal stamp text like DRAFT.",
      },
      {
        title: "Export stamped PDF",
        detail: "Download the rotated and watermarked PDF in one click.",
      },
    ],
  },
  "pdf-to-word": {
    engine: "Text extracted via pdfjs-dist and packaged as Word-compatible .doc",
    steps: [
      {
        title: "Drop a text-based PDF",
        detail: "Extract readable paragraphs from your PDF right in the browser.",
      },
      {
        title: "Review and edit text",
        detail: "Clean up line breaks or edit wording directly in the built-in editor.",
      },
      {
        title: "Download .doc file",
        detail: "Export a Word-compatible .doc document ready to open in Word or LibreOffice.",
      },
    ],
  },
  "image-studio": {
    engine: "Compressed & converted via browser-image-compression, Canvas & JSZip",
    steps: [
      {
        title: "Drop one or many images",
        detail: "Add PNG, JPG, WebP, AVIF, or SVG files in batch.",
      },
      {
        title: "Choose format & quality",
        detail: "Select target format (PNG, JPG, WebP) and compression level while viewing live size savings.",
      },
      {
        title: "Download individually or as ZIP",
        detail: "Save single converted images or bundle the entire batch into a ZIP.",
      },
    ],
  },
  "image-resizer": {
    engine: "Resized and cropped on HTML5 Canvas",
    steps: [
      {
        title: "Upload an image",
        detail: "Load any PNG, JPG, or WebP photo.",
      },
      {
        title: "Set dimensions or aspect ratio",
        detail: "Enter exact pixel width/height or lock to 16:9, 1:1, or 4:3 crop presets.",
      },
      {
        title: "Export resized image",
        detail: "Download the cleanly cropped or resized file.",
      },
    ],
  },
  "local-canva-studio": {
    engine: "Composited in real time on HTML5 Canvas",
    steps: [
      {
        title: "Pick a canvas preset",
        detail: "Start with poster, certificate, Instagram post, or YouTube thumbnail dimensions.",
      },
      {
        title: "Add photo, text & filters",
        detail: "Layer your image, customize headlines, colors, and apply photo filters.",
      },
      {
        title: "Export high-res PNG",
        detail: "Render and download your finished graphic locally.",
      },
    ],
  },
  "badge-cleanup": {
    engine: "Blended pixel-by-pixel on HTML5 Canvas",
    steps: [
      {
        title: "Load an image",
        detail: "Open the image containing a small corner badge or mark you want to clean up.",
      },
      {
        title: "Brush over the mark",
        detail: "Paint over the corner area to blend it smoothly with surrounding pixels.",
      },
      {
        title: "Download cleaned image",
        detail: "Save the updated image directly from your browser.",
      },
    ],
  },
  "exif-inspector": {
    engine: "Parsed binary EXIF headers & stripped via Canvas re-encoding",
    steps: [
      {
        title: "Drop a photo",
        detail: "Inspect hidden camera model, timestamps, and GPS coordinates embedded in JPEG/PNG/WebP files.",
      },
      {
        title: "Review metadata fields",
        detail: "See exactly what personal or location details the file carries.",
      },
      {
        title: "Download stripped copy",
        detail: "Export a clean image with all EXIF metadata removed.",
      },
    ],
  },
  "screenshot-studio": {
    engine: "Framed and rendered on HTML5 Canvas",
    steps: [
      {
        title: "Upload a screenshot",
        detail: "Drop any app, code, or browser screenshot.",
      },
      {
        title: "Style frame, padding & background",
        detail: "Choose gradient backdrops, rounded corners, shadow depth, and padding.",
      },
      {
        title: "Export presentation-ready PNG",
        detail: "Download a polished visual for slides, reports, or social posts.",
      },
    ],
  },
  "video-gif-studio": {
    engine: "Transcoded locally via @ffmpeg/ffmpeg WebAssembly",
    steps: [
      {
        title: "Load a video clip",
        detail: "Drop an MP4, MOV, or WebM file. WebAssembly FFmpeg runs entirely on your CPU.",
      },
      {
        title: "Pick a preset or GIF mode",
        detail: "Target Discord (<8MB), GitHub (<10MB), custom bitrate, or animated GIF conversion.",
      },
      {
        title: "Process and download",
        detail: "Wait for local WASM encoding to finish and save your compressed video or GIF.",
      },
    ],
  },
  "audio-editor": {
    engine: "Decoded and exported using native Web Audio API",
    steps: [
      {
        title: "Open an audio file",
        detail: "Load MP3, WAV, OGG, or M4A audio into the browser.",
      },
      {
        title: "Set trim timestamps & volume",
        detail: "Choose start/end times, adjust gain, and preview playback.",
      },
      {
        title: "Export trimmed WAV",
        detail: "Render and download the edited audio clip as a WAV file.",
      },
    ],
  },
  "video-to-audio": {
    engine: "Audio track decoded via Web Audio API / browser media pipeline",
    steps: [
      {
        title: "Drop a video file",
        detail: "Select an MP4, WebM, or MOV video containing an audio track.",
      },
      {
        title: "Extract audio locally",
        detail: "The browser decodes the audio stream without uploading the video.",
      },
      {
        title: "Download WAV track",
        detail: "Save the extracted audio as a clean WAV file.",
      },
    ],
  },
  "zip-studio": {
    engine: "Read and archived in browser memory with JSZip",
    steps: [
      {
        title: "Extract or create",
        detail: "Drop an existing .zip to browse and download individual files, or add multiple files to bundle.",
      },
      {
        title: "Inspect contents",
        detail: "Preview file names and sizes inside the archive before extracting.",
      },
      {
        title: "Download files or new .zip",
        detail: "Save extracted items or generate a compressed .zip archive.",
      },
    ],
  },
  "billing-generator": {
    engine: "Calculated in React state with A4 CSS print export",
    steps: [
      {
        title: "Choose document type",
        detail: "Switch between Invoice, Receipt, Quote/Estimate, Simple Bill, or Expense Report.",
      },
      {
        title: "Add line items & tax",
        detail: "Enter sender/client details, quantities, rates, and tax % with automatic totals.",
      },
      {
        title: "Print or save as PDF",
        detail: "Export a clean, print-ready A4 document in one click.",
      },
    ],
  },
  "profit-margin": {
    engine: "Computed instantaneously in browser memory",
    steps: [
      {
        title: "Enter cost and selling price",
        detail: "Type your unit cost, selling price, and optional quantity.",
      },
      {
        title: "View live margin & markup",
        detail: "See profit amount, profit margin %, markup %, total cost, and total revenue update immediately.",
      },
      {
        title: "Test pricing scenarios",
        detail: "Tweak numbers to find the right price point for projects or products.",
      },
    ],
  },
  "student-expenses": {
    engine: "Persisted locally in your browser via localStorage",
    steps: [
      {
        title: "Set your monthly allowance",
        detail: "Enter your monthly budget or allowance at the top of the sheet.",
      },
      {
        title: "Log daily expenses",
        detail: "Add hostel, food, travel, and study expenses; everything auto-saves to localStorage.",
      },
      {
        title: "Track balance & export CSV",
        detail: "Monitor remaining balance and savings %, or export a CSV backup anytime.",
      },
    ],
  },
  "qr-generator": {
    engine: "Generated locally using the qrcode library",
    steps: [
      {
        title: "Enter link, UPI ID, or text",
        detail: "Paste any URL, payment string, Wi-Fi info, or plain text.",
      },
      {
        title: "Customize colors & size",
        detail: "Pick foreground/background colors and error correction level.",
      },
      {
        title: "Download PNG or SVG",
        detail: "Export a crisp raster PNG or scalable vector SVG QR code.",
      },
    ],
  },
  "vcard-qr": {
    engine: "Encoded as standard vCard 3.0 payload via qrcode",
    steps: [
      {
        title: "Fill contact details",
        detail: "Enter your name, phone number, email, organization/college, and website.",
      },
      {
        title: "Preview scannable vCard QR",
        detail: "The QR code updates live as you type.",
      },
      {
        title: "Download and share",
        detail: "Save as PNG or SVG so anyone scanning can add you directly to their phone contacts.",
      },
    ],
  },
};
