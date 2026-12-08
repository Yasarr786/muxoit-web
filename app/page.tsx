import Link from "next/link";
import { TOOL_LIST } from "@/lib/tools";

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Fast, Private Video & Audio Tools in Your Browser
        </h1>
        <p className="mt-4 text-base text-slate-600">
          Compress large videos, convert formats to MP4, extract MP3 audio, and trim clips right on your device. No file uploads, no watermarks, and completely free.
        </p>
      </section>

      <section className="mt-10 grid gap-6 sm:grid-cols-2">
        {TOOL_LIST.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-500 hover:shadow-md"
          >
            <h2 className="text-lg font-bold text-slate-900">{tool.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{tool.description}</p>
            <span className="mt-4 inline-block text-sm font-semibold text-blue-600">
              Open tool →
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
