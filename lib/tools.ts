export interface ToolConfig {
  slug: string;
  name: string;
  shortTitle: string;
  description: string;
  accept: string;
  outputExt: string;
  ffmpegArgs: (inputName: string, outputName: string, option?: string, outputFormat?: string) => string[];
  options?: { label: string; value: string }[];
  formatOptions?: { label: string; value: string }[];
  defaultOption?: string;
  howToSteps: string[];
  faqs: { q: string; a: string }[];
  guideParagraphs: string[];
}

export const TOOLS: Record<string, ToolConfig> = {
  "compress-video": {
    slug: "compress-video",
    name: "Online Video Compressor",
    shortTitle: "Compress Video",
    description: "Reduce MP4, MOV, and WebM video file sizes directly in your browser without uploading to a server.",
    accept: "video/*",
    outputExt: "mp4",
    options: [
      { label: "Balanced (CRF 28 - Recommended)", value: "28" },
      { label: "High Quality (CRF 23 - Larger file)", value: "23" },
      { label: "Maximum Compression (CRF 33 - Smallest file)", value: "33" },
    ],
    formatOptions: [
      { label: "MP4", value: "mp4" },
      { label: "WebM", value: "webm" },
      { label: "MKV", value: "mkv" },
      { label: "AVI", value: "avi" },
    ],
    defaultOption: "28",
    ffmpegArgs: (input, output, crf = "28", format = "mp4") => {
      const codec = format === "webm" ? "libvpx-vp9" : "libx264";
      return [
        "-i", input,
        "-vcodec", codec,
        "-crf", crf,
        "-preset", "veryfast",
        "-acodec", format === "webm" ? "libvorbis" : "aac",
        "-b:a", "128k",
        output,
      ];
    },
    howToSteps: [
      "Click the upload area and choose any MP4, MOV, MKV, or WebM video from your device, or load from URL.",
      "Select your output format and compression level: Balanced works best for WhatsApp, email, and web uploads.",
      "Preview your original video before processing.",
      "Click Process File. Your browser compresses the video locally using WebAssembly FFmpeg.",
      "Preview the processed video and click Download Result to save it.",
    ],
    guideParagraphs: [
      "Large video files are difficult to send over messaging apps, email attachments, or slow mobile connections. Muxoit's Online Video Compressor shrinks video file sizes right inside your web browser using H.264 encoding (CRF). Because all processing runs locally on your device, your private videos never leave your phone or computer.",
      "Constant Rate Factor (CRF) controls the balance between visual clarity and file size. A lower number like 23 preserves sharp details for larger screens, while a higher number like 33 aggressively reduces bitrate so a heavy recording fits strict upload limits.",
      "Unlike traditional cloud converters that queue your file on a remote server and make you wait for uploads and downloads, Muxoit processes frames directly in browser memory with zero file-retention risk.",
    ],
    faqs: [
      { q: "Are my videos uploaded to a server?", a: "No. Muxoit runs FFmpeg inside your browser, so your files never leave your device." },
      { q: "Which video formats can I compress?", a: "You can select MP4, MOV, WebM, MKV, and AVI files; the output can be saved as MP4, WebM, MKV, or AVI." },
      { q: "Can I load videos from a URL?", a: "Yes! Click the 'From URL' button and paste a direct link to any video file." },
      { q: "Why does the first conversion take a few extra seconds?", a: "Your browser downloads the lightweight FFmpeg WebAssembly engine once and caches it for instant future use." },
    ],
  },
  "convert-video": {
    slug: "convert-video",
    name: "Free Video Format Converter",
    shortTitle: "Convert Video",
    description: "Convert MOV, MKV, AVI, or WebM videos to MP4, WebM, AVI, and more right in your browser with zero server uploads.",
    accept: "video/*",
    outputExt: "mp4",
    formatOptions: [
      { label: "MP4 (H.264)", value: "mp4" },
      { label: "WebM (VP9)", value: "webm" },
      { label: "MKV (Matroska)", value: "mkv" },
      { label: "AVI", value: "avi" },
      { label: "MOV (QuickTime)", value: "mov" },
    ],
    ffmpegArgs: (input, output, _option, format = "mp4") => {
      const codec = format === "webm" ? "libvpx-vp9" : "libx264";
      const audioCodec = format === "webm" ? "libvorbis" : "aac";
      return [
        "-i", input,
        "-c:v", codec,
        "-preset", "veryfast",
        "-crf", "23",
        "-c:a", audioCodec,
        output,
      ];
    },
    howToSteps: [
      "Select the video file you want to convert or load from URL.",
      "Choose your desired output format (MP4, WebM, MKV, AVI, MOV).",
      "Preview your original video.",
      "Click Process File to transcode the video stream.",
      "Preview the converted video and download when ready.",
    ],
    guideParagraphs: [
      "Different devices and editors save videos in formats that do not always play everywhere—such as Apple MOV files, Matroska MKV containers, or legacy AVI recordings. Converting them to your preferred format with H.264/VP9 video ensures smooth playback on Windows, Android, iOS, browsers, and smart TVs.",
      "Muxoit performs format conversion entirely client-side. That means you avoid upload caps, privacy worries, and watermarks while getting clean, standards-compliant video files ready to share or edit.",
    ],
    faqs: [
      { q: "Does converting work on iPhone MOV recordings?", a: "Yes. Select your MOV file and Muxoit will re-encode it into your chosen format playable on any platform." },
      { q: "Is there a watermark added?", a: "Never. Every file exported by Muxoit is 100% watermark-free." },
      { q: "Can I convert from URL?", a: "Yes! Use the 'From URL' option to load videos directly from the web." },
    ],
  },
  "extract-audio": {
    slug: "extract-audio",
    name: "Extract Audio from Video",
    shortTitle: "Extract Audio",
    description: "Convert any video file into a clean audio track (MP3, WAV, AAC) locally in your browser.",
    accept: "video/*",
    outputExt: "mp3",
    options: [
      { label: "Standard Music Quality (192 kbps)", value: "192k" },
      { label: "High Quality (320 kbps)", value: "320k" },
      { label: "Voice / Podcast (128 kbps)", value: "128k" },
    ],
    formatOptions: [
      { label: "MP3", value: "mp3" },
      { label: "WAV (Lossless)", value: "wav" },
      { label: "M4A (AAC)", value: "m4a" },
    ],
    defaultOption: "192k",
    ffmpegArgs: (input, output, bitrate = "192k", format = "mp3") => {
      if (format === "wav") {
        return ["-i", input, "-vn", "-acodec", "pcm_s16le", output];
      } else if (format === "m4a") {
        return ["-i", input, "-vn", "-acodec", "aac", "-b:a", bitrate, output];
      }
      return ["-i", input, "-vn", "-acodec", "libmp3lame", "-b:a", bitrate, output];
    },
    howToSteps: [
      "Choose any video file (MP4, MOV, MKV, WebM) or load from URL.",
      "Select your preferred audio format (MP3, WAV, M4A) and bitrate.",
      "Preview the original video.",
      "Click Process File to extract audio.",
      "Preview the extracted audio and download.",
    ],
    guideParagraphs: [
      "Extracting audio from a video is ideal when you want to save a lecture, podcast recording, interview, or personal music performance as a lightweight audio file for offline listening.",
      "By stripping the video track (-vn) and encoding directly to your chosen audio format inside your browser, Muxoit produces a small, portable audio file in seconds without sending your media over the internet.",
    ],
    faqs: [
      { q: "What bitrate should I choose?", a: "128 kbps is great for speech and podcasts, 192 kbps suits general audio, and 320 kbps preserves maximum music detail." },
      { q: "What's the difference between MP3, WAV, and M4A?", a: "MP3 is widely compatible and compressed. WAV is lossless but larger. M4A (AAC) offers better quality than MP3 at the same bitrate." },
      { q: "Can I use this on mobile browsers?", a: "Yes, modern Chrome, Edge, and Safari browsers support local audio extraction." },
    ],
  },
  "trim-video": {
    slug: "trim-video",
    name: "Online Video Trimmer & Cutter",
    shortTitle: "Trim Video",
    description: "Cut out unwanted parts of a video by setting exact start and duration times in your browser.",
    accept: "video/*",
    outputExt: "mp4",
    options: [
      { label: "First 15 seconds", value: "00:00:00|15" },
      { label: "First 30 seconds", value: "00:00:00|30" },
      { label: "First 60 seconds", value: "00:00:00|60" },
    ],
    formatOptions: [
      { label: "MP4", value: "mp4" },
      { label: "WebM", value: "webm" },
      { label: "MKV", value: "mkv" },
    ],
    defaultOption: "00:00:00|30",
    ffmpegArgs: (input, output, range = "00:00:00|30") => {
      const [start, duration] = range.split("|");
      return ["-ss", start, "-i", input, "-t", duration, "-c", "copy", output];
    },
    howToSteps: [
      "Pick the video file you want to clip or load from URL.",
      "Choose the clip duration preset and output format.",
      "Preview your original video.",
      "Click Process File for near-instant stream-copy trimming without quality loss.",
      "Preview the trimmed video and download.",
    ],
    guideParagraphs: [
      "When you only need a short highlight clip from a longer recording, trimming avoids re-encoding the entire video. Muxoit uses FFmpeg stream copy (-c copy) to slice the video cleanly while keeping the original resolution and frame rate intact.",
      "Because nothing is uploaded to a remote server, trimming happens in seconds right on your computer or phone.",
    ],
    faqs: [
      { q: "Does trimming reduce video quality?", a: "No. Stream copy cuts the video without re-encoding, preserving 100% of the original quality." },
      { q: "Can I trim videos from URL?", a: "Yes! Load the video from URL first, then trim it." },
    ],
  },
    "pdf-to-word": {
    slug: "pdf-to-word",
    name: "PDF to Word Converter",
    shortTitle: "PDF to DOCX",
    description: "Convert PDF documents to editable Word (DOCX) files directly in your browser.",
    accept: "application/pdf,.pdf",
    outputExt: "docx",
    ffmpegArgs: () => [], // Not using FFmpeg for this
    howToSteps: [
      "Upload your PDF file or load from URL.",
      "Click Process File to convert to Word format.",
      "Download your editable DOCX file.",
    ],
    guideParagraphs: [
      "Converting PDF to Word allows you to edit text, images, and formatting that would otherwise be locked in a PDF. Perfect for modifying contracts, reports, or any document you need to update.",
      "All conversion happens locally in your browser - your sensitive documents never leave your device.",
    ],
    faqs: [
      { q: "Will the formatting be preserved?", a: "Yes, the converter maintains text, basic formatting, and structure. Complex layouts may need minor adjustments." },
      { q: "Are scanned PDFs supported?", a: "Text-based PDFs work best. Scanned PDFs (images) require OCR which is not yet supported." },
    ],
  },
  "word-to-pdf": {
    slug: "word-to-pdf",
    name: "Word to PDF Converter",
    shortTitle: "DOCX to PDF",
    description: "Convert Word documents (DOCX, DOC) to PDF format in your browser.",
    accept: ".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    outputExt: "pdf",
    ffmpegArgs: () => [],
    howToSteps: [
      "Upload your Word document or load from URL.",
      "Click Process File to convert to PDF.",
      "Download your PDF file.",
    ],
    guideParagraphs: [
      "Converting Word to PDF ensures your document looks the same on any device and prevents unauthorized editing. Ideal for sharing final versions of reports, resumes, or contracts.",
      "Process documents locally without uploading to external servers, keeping your confidential files private.",
    ],
    faqs: [
      { q: "Does it work with old .doc files?", a: "Yes, both .doc and .docx formats are supported." },
      { q: "Will fonts and images be preserved?", a: "Yes, the PDF will maintain your document's fonts, images, and layout." },
    ],
  },
  "image-to-pdf": {
    slug: "image-to-pdf",
    name: "Image to PDF Converter",
    shortTitle: "Image to PDF",
    description: "Convert JPG, PNG, WebP images to PDF documents in your browser.",
    accept: "image/*",
    outputExt: "pdf",
    ffmpegArgs: () => [],
    howToSteps: [
      "Upload your image file (JPG, PNG, WebP) or load from URL.",
      "Click Process File to convert to PDF.",
      "Download your PDF document.",
    ],
    guideParagraphs: [
      "Converting images to PDF is useful for creating documents from scanned papers, screenshots, or photos. Perfect for submitting forms, creating portfolios, or archiving visual content.",
      "All processing happens in your browser - no uploads, no privacy concerns.",
    ],
    faqs: [
      { q: "Can I convert multiple images at once?", a: "Currently, one image per conversion. Multiple image support coming soon." },
      { q: "What image formats are supported?", a: "JPG, PNG, WebP, GIF, and BMP are all supported." },
    ],
  },
  "pdf-compress": {
    slug: "pdf-compress",
    name: "PDF Compressor",
    shortTitle: "Compress PDF",
    description: "Reduce PDF file size while maintaining readability in your browser.",
    accept: "application/pdf,.pdf",
    outputExt: "pdf",
    options: [
      { label: "Balanced (Recommended)", value: "balanced" },
      { label: "High Quality (Larger)", value: "high" },
      { label: "Maximum Compression (Smallest)", value: "max" },
    ],
    defaultOption: "balanced",
    ffmpegArgs: () => [],
    howToSteps: [
      "Upload your PDF file or load from URL.",
      "Select compression level.",
      "Click Process File to compress.",
      "Download your smaller PDF.",
    ],
    guideParagraphs: [
      "Large PDFs are difficult to email or upload. Muxoit's PDF compressor reduces file size by optimizing images and removing unnecessary data while keeping text sharp and readable.",
      "Perfect for reducing scanned documents, image-heavy reports, or presentations for email attachments.",
    ],
    faqs: [
      { q: "Will text quality be affected?", a: "No, text remains crisp. Only images are optimized." },
      { q: "How much compression can I expect?", a: "Typically 40-70% reduction depending on the original PDF content." },
    ],
  },
};

export const TOOL_LIST = Object.values(TOOLS);