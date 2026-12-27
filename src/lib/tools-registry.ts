import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export type ToolCategory =
  | "Flagship"
  | "Pipelines"
  | "Images"
  | "PDFs"
  | "Developer";

export type ToolIconName =
  | "FileSearch"
  | "ClipboardList"
  | "EyeOff"
  | "Eraser"
  | "Film"
  | "ScanSearch"
  | "Workflow"
  | "ImageDown"
  | "Crop"
  | "FileWarning"
  | "Frame"
  | "FileStack"
  | "Minimize2"
  | "Images"
  | "Stamp"
  | "Braces"
  | "KeyRound"
  | "Regex"
  | "Hash"
  | "ShieldKeyhole"
  | "ArrowLeftRight"
  | "QrCode";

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
  {
    slug: "pipeline-runner",
    name: "Tool Pipeline Runner",
    shortName: "Pipelines",
    description:
      "Chain multiple local steps in one flow — e.g. Invert Dark Screenshot → Compress → Export PDF, or Merge PDFs → Watermark.",
    category: "Pipelines",
    icon: "Workflow",
    badge: "Signature",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".pdf"],
    keywords: ["pipeline", "chain", "workflow", "invert", "compress", "watermark", "pdf"],
    component: dynamic(() =>
      import("@/components/tools/PipelineRunner").then((m) => m.PipelineRunner)
    ),
  },
  {
    slug: "ats-xray",
    name: "Zero-Upload ATS Resume X-Ray",
    shortName: "ATS X-Ray",
    description:
      "Inspect raw pdfjs-dist extraction order to catch broken 2-column layouts, check quantified bullets, action verbs, links, and JD keyword match.",
    category: "Flagship",
    icon: "FileSearch",
    badge: "Flagship",
    acceptedMimeTypes: ["application/pdf", "text/plain"],
    acceptedExtensions: [".pdf", ".txt"],
    keywords: ["resume", "ats", "cv", "pdf", "keywords", "bullets", "2-column", "career"],
    component: dynamic(() =>
      import("@/components/tools/AtsXrayTool").then((m) => m.AtsXrayTool)
    ),
  },
  {
    slug: "lab-formatter",
    name: "Print-Ready Lab Record Formatter",
    shortName: "Lab Formatter",
    description:
      "Paste code (.c/.cpp/.java/.py/.sql) + drop dark terminal screenshots. Auto-inverts screenshots for ink-saving print and exports clean A4 PDF.",
    category: "Flagship",
    icon: "ClipboardList",
    badge: "Flagship",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp", "text/plain"],
    acceptedExtensions: [".c", ".cpp", ".java", ".py", ".sql", ".txt", ".png", ".jpg"],
    keywords: ["lab", "record", "college", "a4", "print", "invert", "screenshot", "code"],
    component: dynamic(() =>
      import("@/components/tools/LabFormatterTool").then((m) => m.LabFormatterTool)
    ),
  },
  {
    slug: "pii-redactor",
    name: "True PII Redactor (Images & PDFs)",
    shortName: "PII Redactor",
    description:
      "Draw blackout or blur boxes on images and PDF pages, auto-scan text for emails/phones/IPs, and permanently flatten pixels into a clean PNG or PDF.",
    category: "Flagship",
    icon: "EyeOff",
    badge: "Flagship",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".pdf"],
    keywords: ["redact", "pii", "blur", "blackout", "privacy", "email", "phone", "flatten"],
    component: dynamic(() =>
      import("@/components/tools/PiiRedactorTool").then((m) => m.PiiRedactorTool)
    ),
  },
  {
    slug: "badge-cleanup",
    name: "Corner Badge & Watermark Cleanup",
    shortName: "Badge Cleanup",
    description:
      "Canvas brush & patch inpainting tool to locally clean up small corner badges or marks on images with zero uploads.",
    category: "Flagship",
    icon: "Eraser",
    badge: "Flagship",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["cleanup", "watermark", "badge", "inpaint", "brush", "patch", "erase"],
    component: dynamic(() =>
      import("@/components/tools/BadgeCleanupTool").then((m) => m.BadgeCleanupTool)
    ),
  },
  {
    slug: "video-gif-studio",
    name: "Demo Video Shrinker & GIF Maker",
    shortName: "Video & GIF",
    description:
      "Compress .mp4/.mov recordings locally with ffmpeg.wasm to target presets (<8MB Discord, <10MB GitHub README) or export crisp GIFs.",
    category: "Flagship",
    icon: "Film",
    badge: "WASM",
    acceptedMimeTypes: ["video/mp4", "video/quicktime", "video/webm"],
    acceptedExtensions: [".mp4", ".mov", ".webm"],
    keywords: ["video", "gif", "ffmpeg", "wasm", "compress", "discord", "readme", "shrink"],
    component: dynamic(() =>
      import("@/components/tools/VideoGifTool").then((m) => m.VideoGifTool)
    ),
  },
  {
    slug: "pdf-preflight",
    name: "PDF Pre-Flight & Print-Ink Checker",
    shortName: "PDF Pre-Flight",
    description:
      "Inspect any PDF for clickable hyperlinks, page count/dimensions, and grayscale ink coverage before printing or submitting reports.",
    category: "Flagship",
    icon: "ScanSearch",
    badge: "Flagship",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["preflight", "pdf", "ink", "print", "links", "hyperlinks", "dimensions"],
    component: dynamic(() =>
      import("@/components/tools/PdfPreflightTool").then((m) => m.PdfPreflightTool)
    ),
  },
  {
    slug: "image-studio",
    name: "Image Compressor & Format Converter",
    shortName: "Image Studio",
    description:
      "Batch compress with live size savings and convert PNG ↔ JPG ↔ WebP ↔ AVIF or SVG → PNG inside Web Workers + ZIP export.",
    category: "Images",
    icon: "ImageDown",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg"],
    keywords: ["image", "compress", "convert", "webp", "avif", "svg", "png", "jpg", "zip"],
    component: dynamic(() =>
      import("@/components/tools/ImageStudioTool").then((m) => m.ImageStudioTool)
    ),
  },
  {
    slug: "image-resizer",
    name: "Image Resizer & Cropper",
    shortName: "Resizer & Cropper",
    description:
      "Resize by exact dimensions or aspect ratio presets (16:9, 1:1, 4:3) and crop interactively on HTML5 Canvas.",
    category: "Images",
    icon: "Crop",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["resize", "crop", "aspect", "dimensions", "image"],
    component: dynamic(() =>
      import("@/components/tools/ImageResizerTool").then((m) => m.ImageResizerTool)
    ),
  },
  {
    slug: "exif-inspector",
    name: "EXIF Metadata Viewer & Stripper",
    shortName: "EXIF Stripper",
    description:
      "Inspect embedded camera/EXIF tags in JPEG/PNG files and export a clean, metadata-stripped image.",
    category: "Images",
    icon: "FileWarning",
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    acceptedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
    keywords: ["exif", "metadata", "gps", "privacy", "strip", "camera"],
    component: dynamic(() =>
      import("@/components/tools/ExifTool").then((m) => m.ExifTool)
    ),
  },
  {
    slug: "screenshot-studio",
    name: "Screenshot Studio",
    shortName: "Screenshot Studio",
    description:
      "Wrap any screenshot in a sleek browser/window frame with gradient backgrounds, padding, rounded corners, and drop shadow.",
    category: "Images",
    icon: "Frame",
    acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["screenshot", "mockup", "frame", "shadow", "padding", "gradient"],
    component: dynamic(() =>
      import("@/components/tools/ScreenshotStudioTool").then(
        (m) => m.ScreenshotStudioTool
      )
    ),
  },
  {
    slug: "pdf-merge-split",
    name: "Merge & Split PDF",
    shortName: "Merge & Split",
    description:
      "Combine multiple PDFs in custom order or extract specific page ranges (e.g. 1-3, 5) with pdf-lib.",
    category: "PDFs",
    icon: "FileStack",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["pdf", "merge", "split", "extract", "combine", "pages"],
    component: dynamic(() =>
      import("@/components/tools/PdfMergeSplitTool").then((m) => m.PdfMergeSplitTool)
    ),
  },
  {
    slug: "pdf-compress",
    name: "Compress PDF",
    shortName: "Compress PDF",
    description:
      "Shrink oversized scanned or image-heavy PDFs locally by re-encoding pages at configurable DPI & JPEG quality.",
    category: "PDFs",
    icon: "Minimize2",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["pdf", "compress", "shrink", "size", "optimize"],
    component: dynamic(() =>
      import("@/components/tools/PdfCompressTool").then((m) => m.PdfCompressTool)
    ),
  },
  {
    slug: "pdf-images",
    name: "PDF ↔ Images Converter",
    shortName: "PDF ↔ Images",
    description:
      "Render PDF pages to PNG/JPEG (ZIP download) or bundle multiple images into a clean multi-page PDF.",
    category: "PDFs",
    icon: "Images",
    acceptedMimeTypes: ["application/pdf", "image/png", "image/jpeg", "image/webp"],
    acceptedExtensions: [".pdf", ".png", ".jpg", ".jpeg", ".webp"],
    keywords: ["pdf", "png", "jpg", "images", "convert", "render"],
    component: dynamic(() =>
      import("@/components/tools/PdfImagesTool").then((m) => m.PdfImagesTool)
    ),
  },
  {
    slug: "pdf-rotate-watermark",
    name: "Rotate & Watermark PDF",
    shortName: "Rotate & Watermark",
    description:
      "Rotate all or selected PDF pages by 90°/180°/270° and stamp diagonal text watermarks locally.",
    category: "PDFs",
    icon: "Stamp",
    acceptedMimeTypes: ["application/pdf"],
    acceptedExtensions: [".pdf"],
    keywords: ["pdf", "rotate", "watermark", "stamp", "confidential"],
    component: dynamic(() =>
      import("@/components/tools/PdfRotateWatermarkTool").then(
        (m) => m.PdfRotateWatermarkTool
      )
    ),
  },
  {
    slug: "json-diff",
    name: "JSON Formatter, Validator & Diff",
    shortName: "JSON & Diff",
    description:
      "Pretty-print, minify, validate JSON syntax, and compare two JSON payloads side-by-side with line-level diffs.",
    category: "Developer",
    icon: "Braces",
    acceptedMimeTypes: ["application/json", "text/plain"],
    acceptedExtensions: [".json", ".txt"],
    keywords: ["json", "format", "validate", "diff", "minify", "compare"],
    component: dynamic(() =>
      import("@/components/tools/JsonDiffTool").then((m) => m.JsonDiffTool)
    ),
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    shortName: "JWT Decoder",
    description:
      "Decode JSON Web Token headers, payloads, and expiration timestamps locally without ever sending tokens to a server.",
    category: "Developer",
    icon: "KeyRound",
    acceptedMimeTypes: ["text/plain"],
    acceptedExtensions: [".txt", ".jwt"],
    keywords: ["jwt", "token", "decode", "header", "payload", "auth", "exp"],
    component: dynamic(() =>
      import("@/components/tools/JwtDecoderTool").then((m) => m.JwtDecoderTool)
    ),
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    shortName: "Regex Tester",
    description:
      "Test JavaScript regular expressions with flags (g, i, m, s) and live inline match & capture-group highlighting.",
    category: "Developer",
    icon: "Regex",
    acceptedMimeTypes: ["text/plain"],
    acceptedExtensions: [".txt"],
    keywords: ["regex", "regexp", "pattern", "match", "highlight", "groups"],
    component: dynamic(() =>
      import("@/components/tools/RegexTesterTool").then((m) => m.RegexTesterTool)
    ),
  },
  {
    slug: "encoding-hash",
    name: "Base64, URL & Hash (SHA-256 / HMAC)",
    shortName: "Encode & Hash",
    description:
      "Encode/decode Base64 and URL strings, and compute SHA-256, SHA-512, and HMAC signatures via Web Crypto API.",
    category: "Developer",
    icon: "Hash",
    acceptedMimeTypes: ["text/plain"],
    acceptedExtensions: [".txt"],
    keywords: ["base64", "url", "hash", "sha256", "sha512", "hmac", "crypto"],
    component: dynamic(() =>
      import("@/components/tools/EncodingHashTool").then((m) => m.EncodingHashTool)
    ),
  },
  {
    slug: "password-uuid",
    name: "Password & UUID Generator",
    shortName: "Password & UUID",
    description:
      "Generate cryptographically secure passwords and bulk v4 UUIDs using window.crypto.getRandomValues().",
    category: "Developer",
    icon: "ShieldKeyhole",
    acceptedMimeTypes: [],
    acceptedExtensions: [],
    keywords: ["password", "uuid", "random", "crypto", "entropy", "generator"],
    component: dynamic(() =>
      import("@/components/tools/PasswordUuidTool").then((m) => m.PasswordUuidTool)
    ),
  },
  {
    slug: "data-converter",
    name: "CSV ↔ JSON ↔ YAML Converter",
    shortName: "CSV / JSON / YAML",
    description:
      "Convert structured data seamlessly between CSV, JSON, and YAML in your browser with instant download.",
    category: "Developer",
    icon: "ArrowLeftRight",
    acceptedMimeTypes: ["text/csv", "application/json", "text/yaml"],
    acceptedExtensions: [".csv", ".json", ".yaml", ".yml"],
    keywords: ["csv", "json", "yaml", "convert", "data", "table"],
    component: dynamic(() =>
      import("@/components/tools/DataConverterTool").then((m) => m.DataConverterTool)
    ),
  },
  {
    slug: "qr-generator",
    name: "QR Code Generator (PNG / SVG)",
    shortName: "QR Generator",
    description:
      "Create crisp QR codes for URLs, Wi-Fi, or text with custom colors, error correction level, and PNG/SVG export.",
    category: "Developer",
    icon: "QrCode",
    acceptedMimeTypes: [],
    acceptedExtensions: [],
    keywords: ["qr", "qrcode", "svg", "png", "barcode", "link"],
    component: dynamic(() =>
      import("@/components/tools/QrGeneratorTool").then((m) => m.QrGeneratorTool)
    ),
  },
];

export const TOOL_CATEGORIES: ("All" | ToolCategory)[] = [
  "All",
  "Flagship",
  "Pipelines",
  "Images",
  "PDFs",
  "Developer",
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
