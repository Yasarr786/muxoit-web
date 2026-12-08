"use client";

import { useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { TOOLS } from "@/lib/tools";
import { Download, Loader2, Upload, ShieldCheck } from "lucide-react";

export default function BrowserTool({ slug }: { slug: string }) {
  const tool = TOOLS[slug];
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [option, setOption] = useState<string>(tool.defaultOption || "");
  const [status, setStatus] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);
  const [busy, setBusy] = useState<boolean>(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

      const loadFFmpeg = async () => {
    if (ffmpegRef.current) return ffmpegRef.current;
    setStatus("Loading browser FFmpeg engine (first time only)...");
    const ffmpeg = new FFmpeg();
    ffmpeg.on("progress", ({ progress: p }) => {
      if (typeof p === "number" && !Number.isNaN(p)) {
        setProgress(Math.min(100, Math.max(0, Math.round(p * 100))));
      }
    });
    const baseURL = `${window.location.origin}/ffmpeg`;
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
    });
    ffmpegRef.current = ffmpeg;
    return ffmpeg;
  };



  const handleProcess = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setOutputUrl(null);
    setProgress(0);

    try {
      const ffmpeg = await loadFFmpeg();
      const inputExt = (file.name.split(".").pop() || "mp4").toLowerCase();
      const inputName = `input_${Date.now()}.${inputExt}`;
      const outputName = `output_${Date.now()}.${tool.outputExt}`;

      setStatus("Reading file into browser memory...");
      await ffmpeg.writeFile(inputName, await fetchFile(file));

      setStatus("Processing media locally...");
      const args = tool.ffmpegArgs(inputName, outputName, option);
      const exitCode = await ffmpeg.exec(args);

      if (exitCode !== 0) {
        throw new Error(`FFmpeg exited with code ${exitCode}`);
      }

      const data = await ffmpeg.readFile(outputName);
      const bytes = data instanceof Uint8Array ? new Uint8Array(data) : data;
      const blob = new Blob([bytes], {
        type: tool.outputExt === "mp3" ? "audio/mpeg" : "video/mp4",
      });

      await ffmpeg.deleteFile(inputName).catch(() => {});
      await ffmpeg.deleteFile(outputName).catch(() => {});

      setOutputUrl(URL.createObjectURL(blob));
      setStatus("Done! Ready to download.");
    } catch (err: unknown) {
      console.error("Muxoit FFmpeg error:", err);
      const msg = err instanceof Error ? err.message : "Unknown browser error";
      setError(`Processing failed (${msg}). Try a standard MP4 file under 100 MB.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-blue-500 hover:bg-blue-50/40">
        <Upload className="mb-3 h-8 w-8 text-blue-600" />
        <span className="text-base font-semibold text-slate-800">
          {file ? file.name : "Click to choose a media file"}
        </span>
        <span className="mt-1 text-xs text-slate-500">
          {file
            ? `${(file.size / (1024 * 1024)).toFixed(2)} MB selected`
            : "Runs 100% locally in your browser — files never upload"}
        </span>
        <input
          type="file"
          accept={tool.accept}
          className="hidden"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setOutputUrl(null);
            setError(null);
          }}
        />
      </label>

      {tool.options && (
        <div className="mt-5">
          <label className="block text-sm font-medium text-slate-700">Quality / Preset</label>
          <select
            value={option}
            onChange={(e) => setOption(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            {tool.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <button
        onClick={handleProcess}
        disabled={!file || busy}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? `Processing (${progress}%)...` : "Process File"}
      </button>

      {status && !error && (
        <p className="mt-3 text-center text-xs font-medium text-slate-600">{status}</p>
      )}
      {error && <p className="mt-3 text-center text-xs font-medium text-red-600">{error}</p>}

      {outputUrl && (
        <a
          href={outputUrl}
          download={`muxoit-${tool.slug}.${tool.outputExt}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" />
          Download Result (.{tool.outputExt})
        </a>
      )}

      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        <span>Private by design: zero server uploads, zero file storage.</span>
      </div>
    </div>
  );
}
