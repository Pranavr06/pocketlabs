import { notFound } from "next/navigation";
import { getToolBySlug, TOOLS } from "@/lib/tools-registry";
import { ToolHeader } from "@/components/ToolHeader";

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <ToolHeader
        slug={tool.slug}
        title={tool.name}
        description={tool.description}
        category={tool.category}
      />
      <ToolComponent />
    </div>
  );
}
