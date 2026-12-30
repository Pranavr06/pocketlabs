import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getToolBySlug, TOOLS } from "@/lib/tools-registry";
import { ToolHeader } from "@/components/ToolHeader";
import { ToolHowItWorks } from "@/components/ToolHowItWorks";
import { SITE_NAME, SITE_OG_IMAGE, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  const url = `${SITE_URL}/tools/${tool.slug}`;

  return {
    title: tool.name,
    description: tool.description,
    keywords: [tool.name, tool.shortName, tool.category, ...tool.keywords],
    alternates: {
      canonical: `/tools/${tool.slug}`,
    },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title: `${tool.name} — ${SITE_NAME}`,
      description: tool.description,
      images: [
        {
          url: SITE_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${tool.name} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${tool.name} — ${SITE_NAME}`,
      description: tool.description,
      images: [SITE_OG_IMAGE],
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const ToolComponent = tool.component;

  const toolJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web Browser",
    url: `${SITE_URL}/tools/${tool.slug}`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd) }}
      />
      <ToolHeader
        slug={tool.slug}
        title={tool.name}
        description={tool.description}
        category={tool.category}
      />
      <ToolComponent />
      <ToolHowItWorks slug={tool.slug} />
    </div>
  );
}
