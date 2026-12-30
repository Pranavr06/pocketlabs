# PocketLabs

A local-first, zero-upload browser toolbox built for students, developers, and everyday work. Scan documents to PDF, check ATS resume compatibility, format A4 letters, redact sensitive PII, edit images/audio/video, manage ZIP archives, generate invoices, and track monthly student expenses—all **100% locally in your browser** with no accounts and **0 bytes uploaded**.

**Live:** [pocketlabs-tools.vercel.app](https://pocketlabs-tools.vercel.app)

---

## Highlights

- **28 Client-Side Tools** across 7 categories (`Flagship`, `PDF`, `Image`, `Video`, `Audio`, `Files`, `Other`)
- **Zero-Upload Privacy:** Every file stays in browser memory (`Canvas`, `pdf-lib`, `pdfjs-dist`, WebAssembly FFmpeg, Web Audio API, `JSZip`)
- **Universal Dropzone:** Drop any supported file on the home page to jump straight to matching tools
- **Quick Search (`⌘K` / `Ctrl+K`):** Expandable navbar search to find and launch any tool instantly
- **Per-Tool Guides:** Every tool page includes a **How it works** walkthrough and local-engine breakdown
- **Theme & Local Control:** Light (Emerald & White) and Dark (Deep Forest) modes, pinned tools, recent history, and full cache controls at `/settings`

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript 5.8
- **Styling:** Tailwind CSS v4 + `lucide-react` icons
- **Typography:** `Instrument Serif`, `Geist`, and `Geist Mono`
- **Client-Side Processing Engines:**
  - **PDF:** `pdf-lib`, `pdfjs-dist`
  - **Images:** HTML5 `<canvas>`, `browser-image-compression`, `jszip`
  - **Video:** `@ffmpeg/ffmpeg` & `@ffmpeg/util` (WebAssembly)
  - **Audio:** Native Web Audio API
  - **QR Codes:** `qrcode`

---

## Tools Directory (28 Tools)

### 1. Flagship
| Tool | Route | Description |
| :--- | :--- | :--- |
| **ATS Resume X-Ray** | `/tools/ats-xray` | Inspect how hiring software reads your resume PDF, catch broken 2-column layouts, and match job keywords. |
| **Formal & Informal Letter Formatter** | `/tools/letter-formatter` | Write leave applications, formal requests, or personal letters with live A4 preview and Print-to-PDF. |
| **True PII Redactor** | `/tools/pii-redactor` | Draw permanent black or blur boxes over phone numbers, emails, or IDs on images and PDFs with flattened export. |
| **PDF Pre-Flight & Print-Ink Checker** | `/tools/pdf-preflight` | Check page count, dimensions, clickable links, and estimated ink coverage % before printing. |

### 2. PDF
| Tool | Route | Description |
| :--- | :--- | :--- |
| **Mobile Document Scanner & PDF Studio** | `/tools/pdf-scanner-studio` | Capture notes with your camera, apply B&W or grayscale scan filters, rotate pages, and export a multi-page PDF. |
| **Images ↔ PDF Converter** | `/tools/pdf-images` | Turn JPG/PNG/WebP photos into a PDF, or export every PDF page as PNG images inside a ZIP. |
| **Merge & Split PDF** | `/tools/pdf-merge-split` | Combine multiple PDFs in order or extract specific page ranges (e.g., `1-3, 5`). |
| **Reverse, Remove & Odd/Even Pages** | `/tools/pdf-organizer` | Reverse PDF page order, remove pages by range, or extract only odd/even pages for duplex printing. |
| **Compress PDF** | `/tools/pdf-compress` | Shrink oversized PDFs by tuning image quality and scale to fit portal upload limits. |
| **Sign PDF** | `/tools/pdf-sign` | Draw your signature with mouse or touch, place it on any page, and download a signed PDF. |
| **PDF Presentation Mode** | `/tools/pdf-presenter` | Present exported slide deck PDFs full-screen with left/right keyboard arrow navigation. |
| **Rotate & Watermark PDF** | `/tools/pdf-rotate-watermark` | Rotate all pages by 90°/180°/270° and stamp diagonal text watermarks like `DRAFT` or `CONFIDENTIAL`. |
| **PDF to Word (`.doc`)** | `/tools/pdf-to-word` | Extract readable text from a PDF, edit it in-browser, and export a Word-compatible `.doc` file. |

### 3. Image
| Tool | Route | Description |
| :--- | :--- | :--- |
| **Image Compressor & Format Converter** | `/tools/image-studio` | Batch compress and convert PNG, JPG, WebP, AVIF, and SVG → PNG with live size savings and ZIP export. |
| **Image Resizer & Cropper** | `/tools/image-resizer` | Resize by exact pixel dimensions or crop cleanly to `16:9`, `1:1`, and `4:3` presets. |
| **Local Studio & Template Maker** | `/tools/local-canva-studio` | Create posters, certificates, Instagram posts, and YouTube thumbnails with photo filters. |
| **Corner Badge & Watermark Cleanup** | `/tools/badge-cleanup` | Brush over small corner marks or badges on images and blend them out locally on canvas. |
| **EXIF Metadata Viewer & Stripper** | `/tools/exif-inspector` | Inspect hidden camera/GPS metadata in photos and export a clean, stripped copy. |
| **Screenshot Studio** | `/tools/screenshot-studio` | Add clean frames, gradients, padding, and shadows around screenshots for reports and slides. |

### 4. Video
| Tool | Route | Description |
| :--- | :--- | :--- |
| **Video Compressor & GIF Maker** | `/tools/video-gif-studio` | Shrink `.mp4`/`.mov`/`.webm` clips for Discord (`<8MB`) or GitHub (`<10MB`), or convert clips to GIFs via WASM. |

### 5. Audio
| Tool | Route | Description |
| :--- | :--- | :--- |
| **Audio Editor (Trim & Volume)** | `/tools/audio-editor` | Trim start/end timestamps, adjust volume, preview playback, and export WAV directly in the browser. |
| **Extract Audio from Video** | `/tools/video-to-audio` | Pull the audio track out of an MP4, MOV, or WebM video and download it as a clean WAV file. |

### 6. Files
| Tool | Route | Description |
| :--- | :--- | :--- |
| **ZIP Extractor & Creator** | `/tools/zip-studio` | Browse and extract files from any `.zip` archive, or bundle multiple files into a new `.zip` download. |

### 7. Other
| Tool | Route | Description |
| :--- | :--- | :--- |
| **Invoice, Receipt, Quote & Bill Maker** | `/tools/billing-generator` | Create print-ready A4 Invoices, Receipts, Quotes, Simple Bills, and Expense Reports with tax & totals. |
| **Profit Margin Calculator** | `/tools/profit-margin` | Calculate profit, profit margin %, markup %, total cost, and revenue from cost and selling price. |
| **Student Monthly Expense Sheet** | `/tools/student-expenses` | Track monthly allowance, hostel/food/travel/study expenses, balance, savings %, and export CSV (`localStorage`). |
| **QR Code Generator** | `/tools/qr-generator` | Create custom-colored QR codes for links, UPI payment URLs, Wi-Fi, or text with PNG and SVG export. |
| **Contact QR Code (vCard)** | `/tools/vcard-qr` | Generate a scannable vCard QR code that saves your contact details directly into a phone's address book. |

---

## App Routes

- `/` — Hero, Universal Dropzone, and searchable Tool Grid
- `/tools/[slug]` — Individual tool workspace + **How it works** guide
- `/privacy` — Zero-upload privacy policy and `localStorage` details
- `/contact` — Creator info and direct contact links
- `/settings` — Theme switcher (Light/Dark) and local cache management

---

## Getting Started

### Prerequisites
- Node.js 18+ (or 20+ recommended)
- npm

### Installation & Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run Next.js ESLint checks |

---

## Project Structure

```text
src/
├── app/
│   ├── contact/page.tsx       # Creator info & contact links
│   ├── privacy/page.tsx       # Zero-upload privacy overview
│   ├── settings/page.tsx      # Theme & localStorage cache manager
│   ├── tools/[slug]/page.tsx  # Dynamic tool page + How It Works
│   ├── globals.css            # Tailwind v4 & theme CSS variables
│   ├── layout.tsx             # Root layout & fonts
│   └── page.tsx               # Home page (Hero, Dropzone, ToolGrid)
├── components/
│   ├── AppShell.tsx           # Header, theme toggle, footer
│   ├── ToolHeader.tsx         # Breadcrumb, category & pin toggle
│   ├── ToolHowItWorks.tsx     # Per-tool 3-step workflow section
│   ├── ToolGrid.tsx           # Category-filtered tool directory
│   ├── UniversalDropzone.tsx  # Smart file-to-tool router
│   └── tools/                 # 28 client-side tool components
└── lib/
    ├── tools-registry.ts      # Tool metadata, categories & search
    ├── tool-guides.ts         # Per-tool How It Works steps & engines
    ├── local-store.ts         # localStorage helpers (theme, pins, expenses)
    ├── file-handoff.tsx       # Cross-page file handoff context
    ├── pdf-client.ts          # Client-side PDF helpers
    └── ats-analyzer.ts        # Local ATS resume analysis logic
```

---

## Privacy

PocketLabs has **no backend file processing**. Files are held temporarily in browser RAM while you work and discarded when you close or refresh the tab. Only optional preferences (theme, pinned tools, recent history, and Student Monthly Expense Sheet data) are stored in `localStorage`, which can be cleared anytime from `/settings`.

---

## Author & Contact

Built by **Pranav R** (B.Tech Information Science & Engineering, NMAMIT '28 — Udupi, Karnataka).

- **Portfolio:** [pranavr.netlify.app](https://pranavr.netlify.app)
- **GitHub:** [github.com/Pranavr06](https://github.com/Pranavr06)
- **LinkedIn:** [linkedin.com/in/pranavr06](https://www.linkedin.com/in/pranavr06/)
- **Email:** [pranavkundapura18@gmail.com](mailto:pranavkundapura18@gmail.com)
