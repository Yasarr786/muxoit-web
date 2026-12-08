import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TOOLS, TOOL_LIST } from "@/lib/tools";
import BrowserTool from "@/components/BrowserTool";

export function generateStaticParams() {
  return TOOL_LIST.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const tool = TOOLS[params.slug];
  if (!tool) return {};
  return {
    title: tool.name,
    description: tool.description,
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = TOOLS[params.slug];
  if (!tool) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold text-slate-900">{tool.name}</h1>
      <p className="mt-2 text-base text-slate-600">{tool.description}</p>

            <div className="mt-8">
        <BrowserTool slug={tool.slug} />
      </div>


      <article className="prose prose-slate mt-12 max-w-none space-y-6 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">How to Use {tool.name}</h2>
        <ol className="list-decimal space-y-2 pl-5">
          {tool.howToSteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>

        <h2 className="text-xl font-bold text-slate-900">Why Process Media Locally?</h2>
        {tool.guideParagraphs.map((para, i) => (
          <p key={i} className="leading-relaxed">{para}</p>
        ))}

        <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {tool.faqs.map((item, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-semibold text-slate-900">{item.q}</h3>
              <p className="mt-1 text-sm text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
