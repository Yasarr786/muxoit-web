import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/react";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Muxoit - Free Online Video Compressor | Reduce Video Size 70%",
    template: "%s | Muxoit - Free Video Tools",
  },
  description:
    "Compress videos up to 70% smaller, convert formats (MP4, WebM, MKV), extract MP3 audio, and trim clips - all FREE in your browser. No uploads, 100% private. Works with files up to 2GB.",
  keywords: [
    "video compressor",
    "compress video online",
    "free video compressor",
    "reduce video size",
    "video converter",
    "mp4 compressor",
    "online video editor",
    "compress video for whatsapp",
    "compress video for email",
    "browser video compressor",
    "no upload video tool"
  ].join(", "),
  authors: [{ name: "Muxoit", url: "https://muxoit-web.vercel.app" }],
  creator: "Muxoit",
  publisher: "Muxoit",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://muxoit-web.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Muxoit - Free Online Video Compressor & Converter",
    description: "Compress videos up to 70% smaller, convert formats, and extract audio - all FREE in your browser with no uploads",
    url: "https://muxoit-web.vercel.app",
    siteName: "Muxoit",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Muxoit - Free Online Video Tools",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muxoit - Free Online Video Compressor",
    description: "Compress videos 70% smaller in your browser for free",
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: "bG9JVFDXGEGO0FmBwtFtBV6A-YUKossLOkaJ4PGEPF0",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('muxoit-theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased dark:bg-slate-900 dark:text-slate-100 transition-colors">
        <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm dark:border-slate-700 dark:bg-slate-800/80 sticky top-0 z-50">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
              Muxoit
            </Link>
            <div className="flex items-center gap-6">
              <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
                <Link href="/tools/compress-video" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Compress</Link>
                <Link href="/tools/convert-video" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Convert</Link>
                <Link href="/tools/extract-audio" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Audio</Link>
                <Link href="/tools/trim-video" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Trim</Link>
                
                {/* PDF Dropdown */}
                <div className="relative group">
                  <button className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1">
                    PDF
                    <svg className="w-4 h-4 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <div className="absolute top-full left-0 mt-2 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2">
                    <Link href="/tools/image-to-pdf" className="block px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors">
                      Image to PDF
                    </Link>
                    <Link href="/tools/pdf-compress" className="block px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors">
                      Compress PDF
                    </Link>
                  </div>
                </div>
                
                <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About</Link>
              </nav>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">{children}</main>

        <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-sm py-8 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
            <p>© {new Date().getFullYear()} Muxoit. Local browser media tools.</p>
            <div className="flex gap-6">
              <Link href="/about" className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors">About</Link>
              <Link href="/privacy" className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors">Terms</Link>
              <Link href="/contact" className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors">Contact</Link>
            </div>
          </div>
        </footer>

        <Analytics />
      </body>
    </html>
  );
}