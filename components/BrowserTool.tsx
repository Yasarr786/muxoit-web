"use client";

import { useRef, useState, useEffect } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile } from "@ffmpeg/util";
import { TOOLS } from "@/lib/tools";
import { Download, Loader2, Upload, ShieldCheck, Link as LinkIcon, Moon, Sun } from "lucide-react";

// Enable multi-threading
if (typeof window !== "undefined" && "hardwareConcurrency" in navigator) {
  console.log(`Using ${navigator.hardwareConcurrency} CPU cores for processing`);
}

export default function BrowserTool({ slug }: { slug: string }) {
  const tool = TOOLS[slug];
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [urlInput, setUrlInput] = useState<string>("");
  const [option, setOption] = useState<string>(tool.defaultOption || "");
  const [outputFormat, setOutputFormat] = useState<string>(tool.outputExt);
  const [status, setStatus] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);
  const [busy, setBusy] = useState<boolean>(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  // Your existing useEffects
useEffect(() => {
  const savedTheme = localStorage.getItem("muxoit-theme") as "light" | "dark" | null;
  if (savedTheme) {
    setTheme(savedTheme);
  } else {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(prefersDark ? "dark" : "light");
  }
}, []);

useEffect(() => {
  localStorage.setItem("muxoit-theme", theme);
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}, [theme]);

// ADD THIS NEW ONE HERE (3rd useEffect)
useEffect(() => {
  if (outputUrl && file) {
    // Fetch the blob to get actual size
    fetch(outputUrl)
      .then(res => res.blob())
      .then(blob => {
        const outputSize = blob.size;
        const outputMB = (outputSize / (1024 * 1024)).toFixed(2);
        const originalMB = (file.size / (1024 * 1024)).toFixed(2);
        const savings = ((1 - outputSize / file.size) * 100).toFixed(1);
        
        // Update size display
        const sizeEl = document.getElementById('output-size');
        const savingsEl = document.getElementById('size-savings');
        
        if (sizeEl) {
          sizeEl.textContent = `${outputMB} MB`;
        }
        
        if (savingsEl) {
          if (outputSize < file.size) {
            savingsEl.innerHTML = `<span class="text-emerald-600 dark:text-emerald-400">🎉 Saved ${savings}% (${((file.size - outputSize) / (1024 * 1024)).toFixed(2)} MB smaller!)</span>`;
          } else if (outputSize > file.size) {
            savingsEl.innerHTML = `<span class="text-orange-600 dark:text-orange-400">File is ${((outputSize / file.size - 1) * 100).toFixed(1)}% larger (${((outputSize - file.size) / (1024 * 1024)).toFixed(2)} MB bigger)</span>`;
          } else {
            savingsEl.textContent = "Same size";
          }
        }
      });
  }
}, [outputUrl, file]);
  

  

  const loadFFmpeg = async () => {
  if (ffmpegRef.current) return ffmpegRef.current;
  
  try {
    setStatus("Loading FFmpeg engine...");
    const ffmpeg = new FFmpeg();
    
    ffmpeg.on("progress", ({ progress: p }) => {
      if (typeof p === "number" && !Number.isNaN(p)) {
        setProgress(Math.min(100, Math.max(0, Math.round(p * 100))));
      }
    });
    
    // Load from local files
    const baseURL = `${window.location.origin}/ffmpeg`;
    await ffmpeg.load({
      coreURL: `${baseURL}/ffmpeg-core.js`,
      wasmURL: `${baseURL}/ffmpeg-core.wasm`,
    });
    
    ffmpegRef.current = ffmpeg;
    return ffmpeg;
  } catch (err) {
    console.error("FFmpeg error:", err);
    setError(`Failed to load FFmpeg: ${err instanceof Error ? err.message : 'Unknown error'}`);
    throw err;
  }
};
  const handleUrlFetch = async () => {
    if (!urlInput.trim()) return;
    setBusy(true);
    setError(null);
    try {
      setStatus("Fetching file from URL...");
      const response = await fetch(urlInput);
      if (!response.ok) throw new Error("Failed to fetch file from URL");
      const blob = await response.blob();
      const fileName = urlInput.split("/").pop() || "downloaded-file";
      const fileObj = new File([blob], fileName, { type: blob.type });
      setFile(fileObj);
      if (blob.type.startsWith("video/") || blob.type.startsWith("audio/")) {
        setPreviewUrl(URL.createObjectURL(blob));
      }
      setShowUrlInput(false);
      setStatus("File loaded from URL successfully!");
    } catch {
      setError("Could not fetch file from URL. Make sure it's a direct media file link.");
    } finally {
      setBusy(false);
    }
  };

  const isPdfDocTool = ["image-to-pdf", "pdf-compress"].includes(slug);

  const handleProcess = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setOutputUrl(null);
    setProgress(0);

    try {
      // Handle PDF/DOC conversions
      if (isPdfDocTool) {
        setStatus("Processing document...");
        
        if (slug === "pdf-compress") {
          const { PDFDocument } = await import('pdf-lib');
          const pdfBytes = await file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(pdfBytes);
          
          setProgress(50);
          
          const compressedPdfBytes = await pdfDoc.save({
            useObjectStreams: true,
            addDefaultPage: false,
          });
          
          setProgress(100);
          
          const blob = new Blob([new Uint8Array(compressedPdfBytes)], { type: 'application/pdf' });
          setOutputUrl(URL.createObjectURL(blob));
          setStatus("PDF compressed successfully!");
          setBusy(false);
          return;
          
        } else if (slug === "image-to-pdf") {
          const { jsPDF } = await import('jspdf');
          
          const img = new Image();
          const reader = new FileReader();
          
          reader.onload = (e) => {
            img.onload = () => {
              setProgress(50);
              
              const pdf = new jsPDF({
                orientation: img.width > img.height ? 'landscape' : 'portrait',
                unit: 'px',
                format: [img.width, img.height]
              });
              
              pdf.addImage(img.src, 'JPEG', 0, 0, img.width, img.height);
              
              setProgress(100);
              
              const pdfBlob = pdf.output('blob');
              setOutputUrl(URL.createObjectURL(pdfBlob));
              setStatus("Image converted to PDF successfully!");
              setBusy(false);
            };
            
            img.onerror = () => {
              setError("Failed to load image. Please try another file.");
              setBusy(false);
            };
            
            img.src = e.target?.result as string;
          };
          
          reader.onerror = () => {
            setError("Failed to read file. Please try again.");
            setBusy(false);
          };
          
          reader.readAsDataURL(file);
          return;
        }
      }

      // Handle video/audio conversions with FFmpeg
      const ffmpeg = await loadFFmpeg();
      const inputExt = (file.name.split(".").pop() || "mp4").toLowerCase();
      const inputName = `input_${Date.now()}.${inputExt}`;
      const outputName = `output_${Date.now()}.${outputFormat}`;

      setStatus("Reading file into browser memory...");
      const fileData = await fetchFile(file);
      await ffmpeg.writeFile(inputName, fileData);

      setStatus("Processing media locally...");
      const args = tool.ffmpegArgs(inputName, outputName, option, outputFormat);
      const exitCode = await ffmpeg.exec(args);

      if (exitCode !== 0) {
        throw new Error(`FFmpeg exited with code ${exitCode}`);
      }

      const data = await ffmpeg.readFile(outputName);
      const bytes = data instanceof Uint8Array ? new Uint8Array(data) : data;
      
      let mimeType = "video/mp4";
      if (outputFormat === "mp3") mimeType = "audio/mpeg";
      else if (outputFormat === "wav") mimeType = "audio/wav";
      else if (outputFormat === "m4a") mimeType = "audio/mp4";
      else if (outputFormat === "webm") mimeType = "video/webm";
      else if (outputFormat === "avi") mimeType = "video/x-msvideo";
      else if (outputFormat === "mov") mimeType = "video/quicktime";
      else if (outputFormat === "mkv") mimeType = "video/x-matroska";
      
      const blob = new Blob([bytes], { type: mimeType });

      await ffmpeg.deleteFile(inputName).catch(() => {});
      await ffmpeg.deleteFile(outputName).catch(() => {});

      setOutputUrl(URL.createObjectURL(blob));
      setStatus("Done! Preview and download ready.");
    } catch (err) {
      console.error("Muxoit processing error:", err);
      const msg = err instanceof Error ? err.message : "Unknown browser error";
      setError(`Processing failed: ${msg}. Please try a smaller file or different format.`);
    } finally {
      setBusy(false);
    }
  };

  const bgClass = theme === "dark" ? "bg-slate-900" : "bg-white";
  const borderClass = theme === "dark" ? "border-slate-700" : "border-slate-200";
  const textClass = theme === "dark" ? "text-slate-100" : "text-slate-800";
  const textSecondary = theme === "dark" ? "text-slate-400" : "text-slate-600";
  const uploadBg = theme === "dark" ? "bg-slate-800 hover:bg-slate-750" : "bg-slate-50 hover:bg-blue-50/30";
  const uploadBorder = theme === "dark" ? "border-slate-600 hover:border-blue-500" : "border-slate-300 hover:border-blue-500";
  const cardBg = theme === "dark" ? "bg-slate-800/50" : "bg-white";

  return (
    <div className={`rounded-2xl border ${borderClass} ${cardBg} p-8 shadow-lg backdrop-blur-sm transition-all`}>
      {/* Theme Toggle - Professional Style */}
      <div className="mb-6 flex justify-end">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className={`group flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
            theme === "dark" 
              ? "bg-slate-700/50 text-slate-300 hover:bg-slate-700" 
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          {theme === "dark" ? (
            <>
              <Sun className="h-4 w-4 transition-transform group-hover:rotate-45" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 transition-transform group-hover:-rotate-12" />
              <span>Dark</span>
            </>
          )}
        </button>
      </div>

      {/* File Upload / URL Toggle */}
      <div className="mb-6 flex gap-3">
        <button
          onClick={() => setShowUrlInput(false)}
          className={`flex-1 rounded-xl px-5 py-3 text-sm font-semibold transition-all ${
            !showUrlInput
              ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30"
              : theme === "dark"
              ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Upload className="inline h-4 w-4 mr-2" /> Upload File
        </button>
        <button
          onClick={() => setShowUrlInput(true)}
          className={`flex-1 rounded-xl px-5 py-3 text-sm font-semibold transition-all ${
            showUrlInput
              ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30"
              : theme === "dark"
              ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <LinkIcon className="inline h-4 w-4 mr-2" /> From URL
        </button>
      </div>

      {/* URL Input Section */}
      {showUrlInput ? (
        <div className="space-y-4">
          <input
            type="url"
            placeholder="https://example.com/file.mp4"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className={`w-full rounded-xl border ${borderClass} ${bgClass} ${textClass} px-5 py-3.5 text-sm placeholder:${textSecondary} focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all`}
          />
          <button
            onClick={handleUrlFetch}
            disabled={busy || !urlInput.trim()}
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:shadow-xl hover:shadow-blue-500/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            {busy ? <Loader2 className="inline h-4 w-4 animate-spin mr-2" /> : null}
            {busy ? "Fetching..." : "Load from URL"}
          </button>
        </div>
      ) : (
        <label className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed ${uploadBorder} ${uploadBg} p-12 text-center transition-all hover:scale-[1.01]`}>
          <div className={`mb-4 rounded-full ${theme === "dark" ? "bg-blue-500/10" : "bg-blue-50"} p-4`}>
            <Upload className="h-8 w-8 text-blue-600" />
          </div>
          <span className={`text-base font-semibold ${textClass}`}>
            {file ? file.name : "Click to choose a file"}
          </span>
          <span className={`mt-2 text-sm ${textSecondary}`}>
            {file
              ? `${(file.size / (1024 * 1024)).toFixed(2)} MB selected`
              : "100% private — files never leave your browser"}
          </span>
          <input
            type="file"
            accept={tool.accept}
            className="hidden"
            onChange={(e) => {
              const selectedFile = e.target.files?.[0] || null;
              setFile(selectedFile);
              setOutputUrl(null);
              setError(null);
              if (selectedFile && (selectedFile.type.startsWith("video/") || selectedFile.type.startsWith("audio/"))) {
                setPreviewUrl(URL.createObjectURL(selectedFile));
              } else {
                setPreviewUrl(null);
              }
            }}
          />
        </label>
      )}

      {/* Preview Section */}
      {previewUrl && !outputUrl && (
        <div className="mt-6">
          <h3 className={`mb-3 text-sm font-bold ${textClass} uppercase tracking-wide`}>Preview — Original</h3>
          <div className="overflow-hidden rounded-xl border border-slate-700">
            {tool.slug === "extract-audio" || file?.type.startsWith("audio") ? (
              <audio controls src={previewUrl} className="w-full" />
            ) : (
              <video controls src={previewUrl} className="w-full" />
            )}
          </div>
        </div>
      )}

      {/* Output Format Selection */}
      {tool.formatOptions && (
        <div className="mt-6">
          <label className={`block text-sm font-bold ${textClass} mb-2 uppercase tracking-wide`}>Output Format</label>
          <select
            value={outputFormat}
            onChange={(e) => setOutputFormat(e.target.value)}
            className={`w-full rounded-xl border ${borderClass} ${bgClass} ${textClass} px-4 py-3 text-sm font-medium focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all`}
          >
            {tool.formatOptions.map((fmt) => (
              <option key={fmt.value} value={fmt.value}>
                {fmt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Quality/Preset Options */}
      {tool.options && (
        <div className="mt-6">
          <label className={`block text-sm font-bold ${textClass} mb-2 uppercase tracking-wide`}>Quality / Preset</label>
          <select
            value={option}
            onChange={(e) => setOption(e.target.value)}
            className={`w-full rounded-xl border ${borderClass} ${bgClass} ${textClass} px-4 py-3 text-sm font-medium focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all`}
          >
            {tool.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Process Button */}
      <button
        onClick={handleProcess}
        disabled={!file || busy}
        className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4 text-base font-bold text-white shadow-xl shadow-blue-500/30 transition-all hover:shadow-2xl hover:shadow-blue-500/40 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:scale-100"
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        {busy ? `Processing ${progress}%...` : "Process File"}
      </button>

      {/* Status Messages */}
      {status && !error && (
        <p className={`mt-4 text-center text-sm font-medium ${textSecondary}`}>{status}</p>
      )}
      {error && (
        <div className="mt-4 rounded-xl border border-red-500/50 bg-red-500/10 p-4">
          <p className="text-center text-sm font-medium text-red-500">{error}</p>
        </div>
      )}

      {/* Output Preview & Download */}
{outputUrl && (
  <div className="mt-6 space-y-4">
    <div>
      <h3 className={`mb-3 text-sm font-bold ${textClass} uppercase tracking-wide`}>Preview — Processed</h3>
      <div className="overflow-hidden rounded-xl border border-emerald-500/50">
        {outputFormat === "mp3" || outputFormat === "wav" || outputFormat === "m4a" ? (
          <audio controls src={outputUrl} className="w-full" />
        ) : outputFormat === "pdf" ? (
          <iframe src={outputUrl} className="w-full h-96 rounded-xl" title="PDF Preview" />
        ) : (
          <video controls src={outputUrl} className="w-full" />
        )}
      </div>
    </div>

    {/* File Size Comparison */}
    <div className={`rounded-xl ${theme === "dark" ? "bg-slate-800" : "bg-slate-100"} p-4`}>
      <div className="grid grid-cols-2 gap-4 text-center">
        <div>
          <p className={`text-xs ${textSecondary} uppercase tracking-wide mb-1`}>Original Size</p>
          <p className={`text-lg font-bold ${textClass}`}>
            {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : '-'}
          </p>
        </div>
        <div>
          <p className={`text-xs ${textSecondary} uppercase tracking-wide mb-1`}>Processed Size</p>
          <p className={`text-lg font-bold text-emerald-600 dark:text-emerald-400`}>
            {outputUrl ? (
              <span id="output-size">Calculating...</span>
            ) : '-'}
          </p>
        </div>
      </div>
      {file && outputUrl && (
        <div className="mt-3 pt-3 border-t border-slate-300 dark:border-slate-700">
          <p className={`text-sm font-semibold text-center ${textClass}`} id="size-savings">
            Loading comparison...
          </p>
        </div>
      )}
    </div>

    <a
      href={outputUrl}
      download={`muxoit-${tool.slug}.${outputFormat}`}
      className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-4 text-base font-bold text-white shadow-xl shadow-emerald-500/30 transition-all hover:shadow-2xl hover:shadow-emerald-500/40 hover:scale-[1.02]"
    >
      <Download className="h-5 w-5" />
      Download Result (.{outputFormat})
    </a>
  </div>
)}
      {/* Privacy Badge */}
      <div className={`mt-6 flex items-center justify-center gap-2 rounded-xl ${theme === "dark" ? "bg-emerald-500/10" : "bg-emerald-50"} px-4 py-3`}>
        <ShieldCheck className="h-5 w-5 text-emerald-600" />
        <span className={`text-sm font-medium ${theme === "dark" ? "text-emerald-400" : "text-emerald-700"}`}>
          🔒 Private by design — zero uploads, zero storage
        </span>
      </div>

      {/* Performance Tips */}
      <div className={`mt-4 rounded-xl ${theme === "dark" ? "bg-blue-500/10" : "bg-blue-50"} px-4 py-3`}>
        <p className={`text-xs ${theme === "dark" ? "text-blue-400" : "text-blue-700"}`}>
          <strong>⚡ Speed Tips:</strong> Close other browser tabs, use Chrome/Edge for best performance, 
          files under 50MB process fastest
        </p>
      </div>
    </div>
  );
}