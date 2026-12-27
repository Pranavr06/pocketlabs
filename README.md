# Pocket Labs

Local-first, zero-upload browser toolbox for developers & engineering students — image/PDF pipelines, ATS resume X-Ray, print-ready lab formatter, and dev utilities running 100% client-side.

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS + Lucide icons
- **Client-Side Engines:**
  - Images: HTML5 `<canvas>` + `browser-image-compression` + `jszip`
  - PDFs: `pdf-lib` + `pdfjs-dist` (Merge, Split, Redact, ATS Resume X-Ray)
  - Future: `@ffmpeg/ffmpeg` (WASM media tools), Web Crypto API, `qrcode`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Press `⌘K` (or `Ctrl+K`) anywhere to open the command launcher.

## Included Flagship Tools

1. **ATS Resume X-Ray** (`/tools/ats-xray`) — Extracts raw text from PDF/TXT resumes locally, checks sections and contact info, flags formatting risks, and scores keyword match against a job description.
2. **Lab Record Formatter** (`/tools/lab-formatter`) — Formats engineering lab experiments into a print-ready A4 sheet with live preview and Print-to-PDF.
3. **Image Compressor & Converter** (`/tools/image-studio`) — Batch compresses and converts PNG/JPEG/WebP images with live size savings and ZIP export.
4. **PDF Merge, Split & Redact** (`/tools/pdf-studio`) — Merges PDFs, extracts custom page ranges, or applies blackout redaction boxes and strips metadata client-side.
