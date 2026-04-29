type TranscriptViewerProps = {
  transcript: string;
};

export function TranscriptViewer({ transcript }: TranscriptViewerProps) {
  return (
    <section className="bg-zinc-900/30 p-8 rounded-3xl border border-white/5">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Source Transcript</h2>
          <p className="mt-1 text-xs text-zinc-500">
            Original extracted text used for summaries, action items, and citations.
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          Audit
        </span>
      </div>
      <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-2xl border border-white/5 bg-black/30 p-5 text-sm leading-7 text-zinc-300">
        {transcript}
      </pre>
    </section>
  );
}
