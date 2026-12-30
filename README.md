# PocketLabs

Private, zero-upload browser toolbox for students and everyday work — document scanner, PDF tools, ATS resume checker, formal/informal letter formatter, image/video/audio editors, ZIP studio, bills, and student expense tracker running 100% locally in your browser.

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide icons (`Emerald #0F5C45 · White #FFFFFF · Tangerine #F28C28`)
- **Typography:** `Instrument Serif`, `Geist`, and `Geist Mono`
- **Client-Side Engines:**
  - Images: HTML5 `<canvas>` + `browser-image-compression` + `jszip`
  - PDFs: `pdf-lib` + `pdfjs-dist`
  - Video: `@ffmpeg/ffmpeg` (WebAssembly)
  - Audio: Native Web Audio API
  - QR Codes: `qrcode`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Press `⌘K` (or `Ctrl+K`) anywhere to expand the live search bar, and manage theme & local cache at `/settings`.

## Categories (28 Tools)

1. **Flagship** — ATS Resume X-Ray, Formal & Informal Letter Formatter, True PII Redactor, PDF Pre-Flight & Print-Ink Checker
2. **PDF** — Mobile Document Scanner & PDF Studio, Images ↔ PDF Converter, Merge & Split PDF, Reverse / Remove / Odd-Even Pages, Compress PDF, Sign PDF, PDF Presentation Mode, Rotate & Watermark PDF, PDF to Word (`.doc`)
3. **Image** — Image Compressor & Format Converter, Image Resizer & Cropper, Local Studio & Template Maker, Corner Badge Cleanup, EXIF Metadata Stripper, Screenshot Studio
4. **Video** — Video Compressor & GIF Maker (`<8MB` Discord, `<10MB` GitHub, GIF)
5. **Audio** — Audio Editor (Trim & Volume), Extract Audio from Video
6. **Files** — ZIP Extractor & Creator
7. **Other** — Invoice / Receipt / Quote / Bill / Expense Report Maker, Profit Margin Calculator, Student Monthly Expense Sheet (`localStorage`), QR Code Generator, Contact QR Code (vCard)

## Privacy

Zero backend uploads. Every file and expense record is processed strictly inside your browser.
