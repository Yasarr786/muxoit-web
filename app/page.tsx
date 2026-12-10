import Link from "next/link";
import { TOOL_LIST } from "@/lib/tools";
import { Video, FileAudio, Scissors, FileDown, FileText, Image, FileType } from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "compress-video": Video,
  "convert-video": FileDown,
  "extract-audio": FileAudio,
  "trim-video": Scissors,
  "pdf-to-word": FileText,
  "word-to-pdf": FileType,
  "image-to-pdf": Image,
  "pdf-compress": FileDown,
};

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 bg-clip-text text-transparent">
          Professional Media Tools
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
          Compress videos, convert formats, extract audio, and handle documents — all in your browser. 
          <span className="font-semibold text-blue-600 dark:text-blue-400"> Zero uploads. 100% private.</span>
        </p>
      </section>

      {/* Video Tools */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-3">
          <Video className="h-7 w-7 text-blue-600" />
          Video & Audio Tools
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TOOL_LIST.filter(t => ["compress-video", "convert-video", "extract-audio", "trim-video"].includes(t.slug)).map((tool) => {
            const Icon = iconMap[tool.slug];
            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all backdrop-blur-sm"
              >
                <div className="mb-4 inline-flex rounded-xl bg-blue-50 dark:bg-blue-500/10 p-3">
                  <Icon className="h-7 w-7 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                  {tool.shortTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tool.description}
                </p>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Document Tools */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-3">
          <FileText className="h-7 w-7 text-purple-600" />
          Document & PDF Tools
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TOOL_LIST.filter(t => ["pdf-to-word", "word-to-pdf", "image-to-pdf", "pdf-compress"].includes(t.slug)).map((tool) => {
            const Icon = iconMap[tool.slug];
            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all backdrop-blur-sm"
              >
                <div className="mb-4 inline-flex rounded-xl bg-purple-50 dark:bg-purple-500/10 p-3">
                  <Icon className="h-7 w-7 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                  {tool.shortTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tool.description}
                </p>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 to-pink-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="grid gap-8 md:grid-cols-3 py-12">
        <div className="text-center space-y-3">
          <div className="inline-flex rounded-full bg-emerald-50 dark:bg-emerald-500/10 p-4 mb-2">
            <span className="text-3xl">🔒</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">100% Private</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            All processing happens in your browser. Files never leave your device.
          </p>
        </div>
        <div className="text-center space-y-3">
          <div className="inline-flex rounded-full bg-blue-50 dark:bg-blue-500/10 p-4 mb-2">
            <span className="text-3xl">⚡</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Lightning Fast</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No uploads or queues. Process files instantly with WebAssembly.
          </p>
        </div>
        <div className="text-center space-y-3">
          <div className="inline-flex rounded-full bg-purple-50 dark:bg-purple-500/10 p-4 mb-2">
            <span className="text-3xl">🎯</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Professional Quality</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Powered by FFmpeg — the same engine used by professionals worldwide.
          </p>
        </div>
      </section>
    </div>
  );
}