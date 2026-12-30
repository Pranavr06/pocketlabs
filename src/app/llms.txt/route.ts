import { TOOLS, TOOL_CATEGORIES } from "@/lib/tools-registry";
import { CREATOR, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const categories = TOOL_CATEGORIES.filter((c) => c !== "All");

  const toolSections = categories
    .map((category) => {
      const items = TOOLS.filter((t) => t.category === category)
        .map(
          (t) =>
            `- [${t.name}](${SITE_URL}/tools/${t.slug}): ${t.description}`
        )
        .join("\n");
      return `### ${category}\n${items}`;
    })
    .join("\n\n");

  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is a local-first, zero-upload browser toolbox for students, developers, and everyday work. Every tool runs 100% client-side using HTML5 Canvas, pdf-lib, pdfjs-dist, WebAssembly FFmpeg, Web Audio API, JSZip, and qrcode. No account is required and no files are uploaded to any server.

## Core Pages

- [Home](${SITE_URL}/): Universal file dropzone and searchable directory of all ${TOOLS.length} browser tools
- [Privacy Policy](${SITE_URL}/privacy): Zero-upload architecture and localStorage usage details
- [Contact](${SITE_URL}/contact): Creator information and contact links for ${CREATOR.name}
- [Settings](${SITE_URL}/settings): Theme switcher (Light/Dark) and local browser cache controls

## Tools by Category

${toolSections}

## Creator

- Name: ${CREATOR.name}
- Portfolio: ${CREATOR.url}
- GitHub: ${CREATOR.github}
- LinkedIn: ${CREATOR.linkedin}
- Email: ${CREATOR.email}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
