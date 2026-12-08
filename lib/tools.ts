export interface ToolConfig {
  slug: string;
  name: string;
  shortTitle: string;
  description: string;
  accept: string;
  outputExt: string;
  ffmpegArgs: (inputName: string, outputName: string, option?: string) => string[];
  options?: { label: string; value: string }[];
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
    defaultOption: "28",
    ffmpegArgs: (input, output, crf = "28") => [
      "-i", input,
      "-vcodec", "libx264",
      "-crf", crf,
      "-preset", "veryfast",
      "-acodec", "aac",
      "-b:a", "128k",
      output,
    ],
    howToSteps: [
      "Click the upload area and choose any MP4, MOV, MKV, or WebM video from your device.",
      "Pick your compression level: Balanced works best for WhatsApp, email, and web uploads.",
      "Click Process File. Your browser compresses the video locally using WebAssembly FFmpeg.",
      "Click Download Result to save the smaller MP4 video immediately.",
    ],
    guideParagraphs: [
      "Large video files are difficult to send over messaging apps, email attachments, or slow mobile connections. Muxoit's Online Video Compressor shrinks video file sizes right inside your web browser using H.264 encoding (CRF). Because all processing runs locally on your device, your private videos never leave your phone or computer.",
      "Constant Rate Factor (CRF) controls the balance between visual clarity and file size. A lower number like 23 preserves sharp details for larger screens, while a higher number like 33 aggressively reduces bitrate so a heavy recording fits strict upload limits.",
      "Unlike traditional cloud converters that queue your file on a remote server and make you wait for uploads and downloads, Muxoit processes frames directly in browser memory with zero file-retention risk.",
    ],
    faqs: [
      { q: "Are my videos uploaded to a server?", a: "No. Muxoit runs FFmpeg inside your browser, so your files never leave your device." },
      { q: "Which video formats can I compress?", a: "You can select MP4, MOV, WebM, MKV, and AVI files; the output is saved as a universally compatible MP4." },
      { q: "Why does the first conversion take a few extra seconds?", a: "Your browser downloads the lightweight FFmpeg WebAssembly engine once and caches it for instant future use." },
    ],
  },
  "convert-video": {
    slug: "convert-video",
    name: "Free Video Format Converter",
    shortTitle: "Convert Video",
    description: "Convert MOV, MKV, AVI, or WebM videos to standard MP4 right in your browser with zero server uploads.",
    accept: "video/*",
    outputExt: "mp4",
    ffmpegArgs: (input, output) => [
      "-i", input,
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "23",
      "-c:a", "aac",
      output,
    ],
    howToSteps: [
      "Select the MOV, MKV, AVI, or WebM video file you want to convert.",
      "Click Process File to transcode the video stream to standard H.264 MP4.",
      "Wait for the progress bar to reach 100% and save your converted MP4 file.",
    ],
    guideParagraphs: [
      "Different devices and editors save videos in formats that do not always play everywhere—such as Apple MOV files, Matroska MKV containers, or legacy AVI recordings. Converting them to MP4 with H.264 video and AAC audio ensures smooth playback on Windows, Android, iOS, browsers, and smart TVs.",
      "Muxoit performs format conversion entirely client-side. That means you avoid upload caps, privacy worries, and watermarks while getting clean, standards-compliant MP4 files ready to share or edit.",
    ],
    faqs: [
      { q: "Does converting to MP4 work on iPhone MOV recordings?", a: "Yes. Select your MOV file and Muxoit will re-encode it into a standard MP4 playable on any platform." },
      { q: "Is there a watermark added?", a: "Never. Every file exported by Muxoit is 100% watermark-free." },
    ],
  },
  "extract-audio": {
    slug: "extract-audio",
    name: "Extract MP3 Audio from Video",
    shortTitle: "Extract Audio (MP3)",
    description: "Convert any video file into a clean MP3 audio track locally in your browser.",
    accept: "video/*",
    outputExt: "mp3",
    options: [
      { label: "Standard Music Quality (192 kbps)", value: "192k" },
      { label: "High Quality (320 kbps)", value: "320k" },
      { label: "Voice / Podcast (128 kbps)", value: "128k" },
    ],
    defaultOption: "192k",
    ffmpegArgs: (input, output, bitrate = "192k") => [
      "-i", input,
      "-vn",
      "-acodec", "libmp3lame",
      "-b:a", bitrate,
      output,
    ],
    howToSteps: [
      "Choose any video file (MP4, MOV, MKV, WebM) containing the audio you want to extract.",
      "Select your preferred MP3 audio bitrate (128 kbps, 192 kbps, or 320 kbps).",
      "Click Process File and download your standalone MP3 audio file.",
    ],
    guideParagraphs: [
      "Extracting audio from a video is ideal when you want to save a lecture, podcast recording, interview, or personal music performance as a lightweight audio file for offline listening.",
      "By stripping the video track (-vn) and encoding directly to MP3 inside your browser, Muxoit produces a small, portable audio file in seconds without sending your media over the internet.",
    ],
    faqs: [
      { q: "What bitrate should I choose?", a: "128 kbps is great for speech and podcasts, 192 kbps suits general audio, and 320 kbps preserves maximum music detail." },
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
    defaultOption: "00:00:00|30",
    ffmpegArgs: (input, output, range = "00:00:00|30") => {
      const [start, duration] = range.split("|");
      return ["-ss", start, "-i", input, "-t", duration, "-c", "copy", output];
    },
    howToSteps: [
      "Pick the video file you want to clip.",
      "Choose the clip duration preset.",
      "Click Process File for near-instant stream-copy trimming without quality loss.",
    ],
    guideParagraphs: [
      "When you only need a short highlight clip from a longer recording, trimming avoids re-encoding the entire video. Muxoit uses FFmpeg stream copy (-c copy) to slice the video cleanly while keeping the original resolution and frame rate intact.",
      "Because nothing is uploaded to a remote server, trimming happens in seconds right on your computer or phone.",
    ],
    faqs: [
      { q: "Does trimming reduce video quality?", a: "No. Stream copy cuts the video without re-encoding, preserving 100% of the original quality." },
    ],
  },
};

export const TOOL_LIST = Object.values(TOOLS);
