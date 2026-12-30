import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export type ToolCategory =
  | "Flagship"
  | "PDF"
  | "Image"
  | "Video"
  | "Audio"
  | "Files"
  | "Other";

export type ToolIconName =
  | "FileSearch"
  | "Mail"
  | "ClipboardList"
  | "EyeOff"
  | "Eraser"
  | "Film"
  | "ScanSearch"
  | "Workflow"
  | "Camera"
  | "ArrowDownUp"
  | "PenTool"
  | "Presentation"
  | "FileText"
  | "ImageDown"
  | "Crop"
  | "FileWarning"
  | "Frame"
  | "LayoutTemplate"
  | "FileStack"
  | "Minimize2"
  | "Images"
  | "Stamp"
  | "Music"
  | "Volume2"
  | "FileArchive"
  | "Receipt"
  | "Calculator"
  | "Wallet"
  | "QrCode"
  | "Contact";

export interface ToolDefinition {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  category: ToolCategory;
  icon: ToolIconName;
  badge?: string;
  acceptedMimeTypes: string[];
  acceptedExtensions: string[];
  keywords: string[];
  component: ComponentType;
}

export const TOOLS: ToolDefinition[] = [
  // 1. Flagship Tools
  {
    slug: "ats-xray",
    name: "ATS Resume X-Ray",
    shortName: "ATS X-Ray",
    description:
      "See how hiring software reads your resume PDF, catch broken 2-column layouts, missing keywords, and weak bullet points.",
    category: "Flagship",
    icon: "FileSearch",
    badge: "Flagship",
    acceptedMimeTypes: ["application/pdf", "text/plain"],
    acceptedExtensions: [".pdf", ".txt"],
    keywords: ["resume", "ats", "cv", "pdf", "job", "student", "placement"],
    component: dynamic(() =>
      import("@/components/tools/AtsXrayTool").then((m) => m.AtsXrayTool)
    ),
  },
  {
    slug: "letter-formatter",
    name: "Formal & Informal Letter Formatter",
    shortName: "Letter Formatter",
    description:
      "Write leave applications, formal requests, or personal letters with live A4 preview and instant Print-to-PDF.",
    category: "Flagship",
    icon: "Mail",
    badge: "Flagship",
    acceptedMimeTypes: ["text/plain"],
    acceptedExtensions: [".txt"],
    keywords: ["letter", "formal", "informal", "leave", "application", "print", "a4"],
    component: dynamic(() =>
      import("@/components/tools/LetterFormatterTool").then((m) => m.LetterFormatterTool)
    ),
  },
  {
    slug: "pii-redactor",
    name: "True PII Redactor",
    shortName: "PII Redactor",
    description:
      "Draw permanent black or blur boxes over phone numbers, emails, or IDs on images and PDFs with flattened pixel export.",
    category: "Flagship",
    icon: "EyeOff",
    badge: "Flagship",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".pdf"],
    keywords: ["redact", "pii", "blur", "blackout", "privacy", "hide", "id"],
    component: dynamic(() =>
      import("@/components/tools/PiiRedactorTool").then((m) => m.PiiRedactorTool)
    ),
  },
  {
    slug: "pdf-preflight",
    name: "PDF Pre-Flight & Print-Ink Checker",
    shortName: "PDF Pre-Flight",
    description:
      "Check page count, dimensions, clickable links, and ink coverage % before printing or submitting college reports.",
    category: "Flagship",
    icon: "ScanSearch",
    badge: "Flagship",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["preflight", "pdf", "ink", "print", "links", "report"],
    component: dynamic(() =>
      import("@/components/tools/PdfPreflightTool").then((m) => m.PdfPreflightTool)
    ),
  },

  // 2. PDF Tools
  {
    slug: "pdf-scanner-studio",
    name: "Mobile Document Scanner & PDF Studio",
    shortName: "PDF Scanner",
    description:
      "Capture notes with your phone camera, apply B&W or grayscale scan filters, rotate pages, and export a clean multi-page PDF.",
    category: "PDF",
    icon: "Camera",
    badge: "Scanner",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["scan", "scanner", "camera", "adobe", "mobile", "notes", "pdf"],
    component: dynamic(() =>
      import("@/components/tools/PdfScannerStudioTool").then((m) => m.PdfScannerStudioTool)
    ),
  },
  {
    slug: "pdf-images",
    name: "Images ↔ PDF Converter",
    shortName: "PDF ↔ Images",
    description:
      "Turn JPG/PNG/WebP photos into a PDF, or export every page of a PDF as PNG images inside a ZIP file.",
    category: "PDF",
    icon: "Images",
    acceptedMimeTypes: ["application/pdf", "image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".pdf", ".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["pdf", "jpg", "png", "webp", "image", "convert"],
    component: dynamic(() =>
      import("@/components/tools/PdfImagesTool").then((m) => m.PdfImagesTool)
    ),
  },
  {
    slug: "pdf-merge-split",
    name: "Merge & Split PDF",
    shortName: "Merge & Split",
    description:
      "Combine multiple PDFs in order or extract specific page ranges (like 1-3, 5) right in your browser.",
    category: "PDF",
    icon: "FileStack",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["pdf", "merge", "split", "combine", "extract"],
    component: dynamic(() =>
      import("@/components/tools/PdfMergeSplitTool").then((m) => m.PdfMergeSplitTool)
    ),
  },
  {
    slug: "pdf-organizer",
    name: "Reverse, Remove & Odd/Even Pages",
    shortName: "Organize Pages",
    description:
      "Reverse PDF page order, remove pages by range, or extract only odd or even pages for double-sided printing.",
    category: "PDF",
    icon: "ArrowDownUp",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["reverse", "remove", "odd", "even", "pages", "pdf", "print"],
    component: dynamic(() =>
      import("@/components/tools/PdfOrganizerTool").then((m) => m.PdfOrganizerTool)
    ),
  },
  {
    slug: "pdf-compress",
    name: "Compress PDF",
    shortName: "Compress PDF",
    description:
      "Shrink oversized PDFs by lowering image quality and scale so they fit college portal upload limits.",
    category: "PDF",
    icon: "Minimize2",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["compress", "shrink", "size", "pdf", "upload"],
    component: dynamic(() =>
      import("@/components/tools/PdfCompressTool").then((m) => m.PdfCompressTool)
    ),
  },
  {
    slug: "pdf-sign",
    name: "Sign PDF",
    shortName: "Sign PDF",
    description:
      "Draw your signature with mouse or touch, choose page and position, and download a signed PDF.",
    category: "PDF",
    icon: "PenTool",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["sign", "signature", "pdf", "form", "contract"],
    component: dynamic(() =>
      import("@/components/tools/PdfSignTool").then((m) => m.PdfSignTool)
    ),
  },
  {
    slug: "pdf-presenter",
    name: "PDF Presentation Mode",
    shortName: "Present PDF",
    description:
      "Present Keynote, PowerPoint, or Google Slides PDFs full-screen using left/right keyboard arrows.",
    category: "PDF",
    icon: "Presentation",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["present", "slides", "presentation", "fullscreen", "pdf", "ppt"],
    component: dynamic(() =>
      import("@/components/tools/PdfPresenterTool").then((m) => m.PdfPresenterTool)
    ),
  },
  {
    slug: "pdf-rotate-watermark",
    name: "Rotate & Watermark PDF",
    shortName: "Rotate & Stamp",
    description:
      "Rotate all pages by 90°/180°/270° and stamp diagonal text watermarks like DRAFT or CONFIDENTIAL.",
    category: "PDF",
    icon: "Stamp",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["rotate", "watermark", "stamp", "pdf"],
    component: dynamic(() =>
      import("@/components/tools/PdfRotateWatermarkTool").then(
        (m) => m.PdfRotateWatermarkTool
      )
    ),
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word (.doc)",
    shortName: "PDF to Word",
    description:
      "Extract readable text from a PDF, edit it right in the browser, and export a Word-compatible .doc file.",
    category: "PDF",
    icon: "FileText",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["pdf", "word", "doc", "docx", "convert", "text"],
    component: dynamic(() =>
      import("@/components/tools/PdfToWordTool").then((m) => m.PdfToWordTool)
    ),
  },

  // 3. Image Tools
  {
    slug: "image-studio",
    name: "Image Compressor & Format Converter",
    shortName: "Image Studio",
    description:
      "Batch compress and convert PNG, JPG, WebP, AVIF, and SVG → PNG with live size savings and ZIP export.",
    category: "Image",
    icon: "ImageDown",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg"],
    keywords: ["image", "compress", "convert", "webp", "avif", "svg", "png", "jpg"],
    component: dynamic(() =>
      import("@/components/tools/ImageStudioTool").then((m) => m.ImageStudioTool)
    ),
  },
  {
    slug: "image-resizer",
    name: "Image Resizer & Cropper",
    shortName: "Resizer & Cropper",
    description:
      "Resize by exact pixel dimensions or crop cleanly to 16:9, 1:1, and 4:3 presets.",
    category: "Image",
    icon: "Crop",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["resize", "crop", "aspect", "dimensions", "image"],
    component: dynamic(() =>
      import("@/components/tools/ImageResizerTool").then((m) => m.ImageResizerTool)
    ),
  },
  {
    slug: "local-canva-studio",
    name: "Local Studio & Template Maker",
    shortName: "Local Studio",
    description:
      "Mini local Canva/Picsart for posters, certificates, Instagram posts, and YouTube thumbnails with photo filters.",
    category: "Image",
    icon: "LayoutTemplate",
    badge: "Studio",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["canva", "picsart", "poster", "certificate", "template", "thumbnail"],
    component: dynamic(() =>
      import("@/components/tools/LocalCanvasStudioTool").then(
        (m) => m.LocalCanvasStudioTool
      )
    ),
  },
  {
    slug: "badge-cleanup",
    name: "Corner Badge & Watermark Cleanup",
    shortName: "Badge Cleanup",
    description:
      "Brush over small corner marks or badges on images and blend them out locally on canvas.",
    category: "Image",
    icon: "Eraser",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["cleanup", "watermark", "badge", "erase", "remove"],
    component: dynamic(() =>
      import("@/components/tools/BadgeCleanupTool").then((m) => m.BadgeCleanupTool)
    ),
  },
  {
    slug: "exif-inspector",
    name: "EXIF Metadata Viewer & Stripper",
    shortName: "EXIF Stripper",
    description:
      "Check hidden camera/GPS metadata in photos and export a clean, stripped copy.",
    category: "Image",
    icon: "FileWarning",
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    acceptedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
    keywords: ["exif", "metadata", "gps", "strip", "privacy"],
    component: dynamic(() =>
      import("@/components/tools/ExifTool").then((m) => m.ExifTool)
    ),
  },
  {
    slug: "screenshot-studio",
    name: "Screenshot Studio",
    shortName: "Screenshot Studio",
    description:
      "Add clean frames, gradients, padding, and shadows around screenshots for reports and presentations.",
    category: "Image",
    icon: "Frame",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["screenshot", "frame", "mockup", "shadow", "slides"],
    component: dynamic(() =>
      import("@/components/tools/ScreenshotStudioTool").then(
        (m) => m.ScreenshotStudioTool
      )
    ),
  },

  // 4. Video
  {
    slug: "video-gif-studio",
    name: "Video Compressor & GIF Maker",
    shortName: "Video & GIF",
    description:
      "Shrink .mp4/.mov videos to fit Discord (<8MB) or GitHub (<10MB), or convert clips into crisp GIFs.",
    category: "Video",
    icon: "Film",
    badge: "WASM",
    acceptedMimeTypes: ["video/mp4", "video/quicktime", "video/webm"],
    acceptedExtensions: [".mp4", ".mov", ".webm"],
    keywords: ["video", "compress", "gif", "discord", "shrink", "mp4"],
    component: dynamic(() =>
      import("@/components/tools/VideoGifTool").then((m) => m.VideoGifTool)
    ),
  },

  // 5. Audio
  {
    slug: "audio-editor",
    name: "Audio Editor (Trim & Volume)",
    shortName: "Audio Editor",
    description:
      "Trim start/end timestamps, adjust volume, preview playback, and export WAV directly in your browser.",
    category: "Audio",
    icon: "Music",
    acceptedMimeTypes: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"],
    acceptedExtensions: [".mp3", ".wav", ".ogg", ".m4a"],
    keywords: ["audio", "trim", "cut", "editor", "volume", "wav", "mp3"],
    component: dynamic(() =>
      import("@/components/tools/AudioEditorTool").then((m) => m.AudioEditorTool)
    ),
  },
  {
    slug: "video-to-audio",
    name: "Extract Audio from Video",
    shortName: "Video → Audio",
    description:
      "Pull the audio track out of an MP4, MOV, or WebM video and download it as a clean WAV file.",
    category: "Audio",
    icon: "Volume2",
    acceptedMimeTypes: ["video/mp4", "video/webm", "video/quicktime"],
    acceptedExtensions: [".mp4", ".webm", ".mov"],
    keywords: ["extract", "audio", "video", "mp4", "wav", "sound"],
    component: dynamic(() =>
      import("@/components/tools/VideoToAudioTool").then((m) => m.VideoToAudioTool)
    ),
  },

  // 6. Files
  {
    slug: "zip-studio",
    name: "ZIP Extractor & Creator",
    shortName: "ZIP Studio",
    description:
      "Browse and extract files inside any .zip archive, or bundle multiple files into a new .zip download.",
    category: "Files",
    icon: "FileArchive",
    acceptedMimeTypes: ["application/zip"],
    acceptedExtensions: [".zip"],
    keywords: ["zip", "extract", "unzip", "compress", "archive", "files"],
    component: dynamic(() =>
      import("@/components/tools/ZipStudioTool").then((m) => m.ZipStudioTool)
    ),
  },

  // 7. Other Tools
  {
    slug: "billing-generator",
    name: "Invoice, Receipt, Quote & Bill Maker",
    shortName: "Bills & Invoices",
    description:
      "Create print-ready A4 Invoices, Receipts, Quotes/Estimates, Simple Bills, and Expense Reports with tax & totals.",
    category: "Other",
    icon: "Receipt",
    acceptedMimeTypes: [],
    acceptedExtensions: [],
    keywords: ["invoice", "receipt", "quote", "estimate", "bill", "expense", "report"],
    component: dynamic(() =>
      import("@/components/tools/DocumentBillingTool").then((m) => m.DocumentBillingTool)
    ),
  },
  {
    slug: "profit-margin",
    name: "Profit Margin Calculator",
    shortName: "Profit Margin",
    description:
      "Instantly calculate profit, profit margin %, markup %, total cost, and revenue from cost and selling price.",
    category: "Other",
    icon: "Calculator",
    acceptedMimeTypes: [],
    acceptedExtensions: [],
    keywords: ["profit", "margin", "markup", "calculator", "business", "price"],
    component: dynamic(() =>
      import("@/components/tools/ProfitMarginTool").then((m) => m.ProfitMarginTool)
    ),
  },
  {
    slug: "student-expenses",
    name: "Student Monthly Expense Sheet",
    shortName: "Expense Sheet",
    description:
      "Track monthly allowance, hostel/food/travel/study expenses, balance, savings %, and export CSV (saved locally).",
    category: "Other",
    icon: "Wallet",
    badge: "Student",
    acceptedMimeTypes: [],
    acceptedExtensions: [],
    keywords: ["expense", "budget", "student", "monthly", "balance", "sheet", "money"],
    component: dynamic(() =>
      import("@/components/tools/StudentExpenseTool").then((m) => m.StudentExpenseTool)
    ),
  },
  {
    slug: "qr-generator",
    name: "QR Code Generator",
    shortName: "QR Generator",
    description:
      "Create custom-colored QR codes for links, UPI payment URLs, Wi-Fi, or text with PNG and SVG export.",
    category: "Other",
    icon: "QrCode",
    acceptedMimeTypes: [],
    acceptedExtensions: [],
    keywords: ["qr", "qrcode", "upi", "link", "png", "svg"],
    component: dynamic(() =>
      import("@/components/tools/QrGeneratorTool").then((m) => m.QrGeneratorTool)
    ),
  },
  {
    slug: "vcard-qr",
    name: "Contact QR Code (vCard)",
    shortName: "Contact QR",
    description:
      "Generate a scannable vCard QR code that saves your name, phone, email, and college directly into contacts.",
    category: "Other",
    icon: "Contact",
    acceptedMimeTypes: [],
    acceptedExtensions: [],
    keywords: ["vcard", "contact", "qr", "phone", "email", "card"],
    component: dynamic(() =>
      import("@/components/tools/VCardQrTool").then((m) => m.VCardQrTool)
    ),
  },
];

export const TOOL_CATEGORIES: ("All" | ToolCategory)[] = [
  "All",
  "Flagship",
  "PDF",
  "Image",
  "Video",
  "Audio",
  "Files",
  "Other",
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function matchToolsForFile(file: File): ToolDefinition[] {
  const lowerName = file.name.toLowerCase();
  return TOOLS.filter((tool) => {
    const extMatch = tool.acceptedExtensions.some((ext) => lowerName.endsWith(ext));
    const mimeMatch =
      file.type.length > 0 && tool.acceptedMimeTypes.includes(file.type);
    return extMatch || mimeMatch;
  });
}

export function searchTools(query: string): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  return TOOLS.filter((tool) => {
    const haystack = [
      tool.name,
      tool.shortName,
      tool.description,
      tool.category,
      tool.slug,
      ...tool.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
