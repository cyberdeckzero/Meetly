"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { buildApiUrl } from "@/lib/api-client";
import { Button } from "@repo/ui";

export function UploadTranscriptForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const response = await fetch(buildApiUrl("/meetings"), {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const payload = (await response.json()) as {
        error?: string;
        meeting?: { id: string };
      };

      if (!response.ok || !payload.meeting) {
        setError(payload.error ?? "Upload failed.");
        return;
      }

      router.push(`/meetings/${payload.meeting.id}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      <form className="space-y-8" onSubmit={handleSubmit}>
        <div className="space-y-4">
          <label htmlFor="file" className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 ml-1">
            Source Document
          </label>
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-[28px] blur-xl opacity-0 group-hover:opacity-100 transition duration-1000" />
            <div className="relative border-2 border-dashed border-white/5 rounded-[28px] p-12 hover:border-blue-500/30 transition-all cursor-pointer bg-white/[0.02] hover:bg-white/[0.04]">
              <input 
                id="file"
                accept=".txt,.pdf,text/plain,application/pdf" 
                name="file" 
                required 
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-500">
                  ☁️
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                    Click to browse or drag & drop
                  </p>
                  <p className="text-sm text-zinc-500 font-medium">
                    TXT or PDF transcripts up to 10 MB
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-5 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 animate-in shake duration-500">
            <span className="text-xl">⚠️</span>
            <p className="text-sm text-red-400 font-bold">{error}</p>
          </div>
        )}

        <Button 
          disabled={isPending} 
          type="submit"
          className="w-full h-16 bg-white text-black hover:bg-zinc-200 rounded-2xl font-bold text-base transition-all shadow-2xl shadow-white/5 active:scale-[0.98]"
        >
          {isPending ? (
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              Initializing Neural Engine...
            </div>
          ) : (
            "Start Intelligence Processing"
          )}
        </Button>
      </form>
    </div>
  );
}
