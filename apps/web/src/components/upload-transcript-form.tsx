"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { buildApiUrl } from "@/lib/api-client";
import { Button } from "@repo/ui";
import { FileUpload } from "@/components/ui/file-upload";

export function UploadTranscriptForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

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
            <div className="relative border-2 border-dashed border-white/5 rounded-[28px] p-2 overflow-hidden bg-white/[0.02] hover:bg-white/[0.04] transition-all">
              <FileUpload 
                onChange={(files) => setFile(files[0] || null)}
              />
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
              Processing...
            </div>
          ) : (
            "Process Transcript"
          )}
        </Button>
      </form>
    </div>
  );
}
