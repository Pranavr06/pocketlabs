# Contributing to PocketLabs

Thanks for your interest in contributing to **PocketLabs**! PocketLabs is a local-first, zero-upload browser toolbox—every tool runs 100% client-side in the browser.

## Core Principles

1. **Zero Backend Uploads:** Never send user files, text, or personal data to an external API or server. All processing must happen locally in the browser (`Canvas`, `pdf-lib`, `pdfjs-dist`, WebAssembly, Web Audio API, `localStorage`, etc.).
2. **No Login / No Tracking:** Keep all tools usable without accounts, tracking cookies, or telemetry.
3. **Clean UI & Accessibility:** Follow the existing Tailwind v4 + CSS variable tokens (`--pl-bg`, `--pl-surface`, `--pl-border`, `--pl-text`, `--pl-muted`) so both Light and Dark modes look crisp.

## Local Setup

```bash
git clone https://github.com/Pranavr06/pocketlabs.git
cd pocketlabs
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Adding a New Tool

1. Create your tool component under `src/components/tools/<YourTool>.tsx`.
2. Register it in `src/lib/tools-registry.ts` under the appropriate category.
3. Add a 3-step guide for its slug in `src/lib/tool-guides.ts` so the **How it works** section renders automatically on `/tools/<slug>`.

## Before Opening a Pull Request

Run type checking and a production build locally:

```bash
npm run typecheck
npm run build
```

## Pull Request Process

1. Fork the repository and create a branch from `main` (e.g. `feat/audio-fade` or `fix/pdf-merge-order`).
2. Keep changes focused and well-tested in both Light and Dark mode.
3. Open a Pull Request against `main` with a clear description of what changed and why.
