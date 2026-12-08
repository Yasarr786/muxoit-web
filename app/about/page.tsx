export const metadata = { title: "About Muxoit" };
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 text-slate-700">
      <h1 className="text-3xl font-bold text-slate-900">About Muxoit</h1>
      <p>Muxoit provides free, browser-based video and audio utilities built for speed and privacy. Using WebAssembly technology, every compression, conversion, and audio extraction runs directly on your own device without uploading files to remote servers.</p>
      <p>We also maintain an open-source desktop/local edition on GitHub for developers who want command-line and local workflow automation.</p>
    </div>
  );
}
