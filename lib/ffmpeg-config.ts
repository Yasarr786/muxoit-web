export const FFMPEG_CONFIG = {
  // Use all available CPU threads
  threads: typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4,
  
  // Memory optimization
  maxMemory: 512 * 1024 * 1024, // 512MB
  
  // Chunk size for large files
  chunkSize: 1024 * 1024, // 1MB chunks
  
  // Presets for speed
  presets: {
    ultrafast: "ultrafast",
    superfast: "superfast",
    veryfast: "veryfast",
  },
};

export const getOptimalPreset = (fileSize: number): string => {
  // Smaller files can use better quality, larger files need speed
  if (fileSize < 10 * 1024 * 1024) return "veryfast"; // < 10MB
  if (fileSize < 50 * 1024 * 1024) return "superfast"; // < 50MB
  return "ultrafast"; // > 50MB
};