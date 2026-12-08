import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Muxoit — Free Browser Video Compressor, Converter & Audio Tools",
    template: "%s | Muxoit",
  },
  description:
    "Compress videos, convert formats to MP4, extract MP3 audio, and trim clips directly in your browser. 100% private with zero server uploads.",
  verification: {
    google: "bG9JVFDXGEGO0FmBwtFtBV6A-YUKossLOkaJ4PGEPF0",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-bold tracking-tight text-blue-600">
              Muxoit
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm font-medium text-slate-600">
              <Link href="/tools/compress-video" className="hover:text-blue-600">Compress</Link>
              <Link href="/tools/convert-video" className="hover:text-blue-600">Convert</Link>
              <Link href="/tools/extract-audio" className="hover:text-blue-600">MP3 Extract</Link>
              <Link href="/tools/trim-video" className="hover:text-blue-600">Trim</Link>
              <Link href="/about" className="hover:text-blue-600">About</Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>

        <footer className="border-t border-slate-200 bg-white py-8 text-sm text-slate-500">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
            <p>© {new Date().getFullYear()} Muxoit. Local browser media tools.</p>
            <div className="flex gap-5">
              <Link href="/about" className="hover:text-slate-800">About</Link>
              <Link href="/privacy" className="hover:text-slate-800">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-slate-800">Terms</Link>
              <Link href="/contact" className="hover:text-slate-800">Contact</Link>
            </div>
          </div>
        </footer>

        <Analytics />
      </body>
    </html>
  );
}
