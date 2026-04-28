"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { buildApiUrl } from "@/lib/api-client";
import { Button } from "@repo/ui-components";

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
    <section className="border border-border rounded-lg p-8 bg-card">
      <div className="space-y-4 mb-8">
        <p className="text-sm font-semibold text-primary uppercase tracking-wide">Upload Transcript</p>
        <h2 className="text-2xl font-bold">Process one meeting end to end</h2>
        <p className="text-muted-foreground max-w-2xl">
          TXT and text-based PDF files are supported up to 10 MB. Uploading triggers parsing,
          summarization, chunking, embeddings, and indexed question-answering.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label htmlFor="file" className="block text-sm font-medium">
            Transcript file
          </label>
          <div className="border-2 border-dashed border-border rounded-lg p-6 hover:border-primary transition-colors cursor-pointer">
            <input 
              id="file"
              accept=".txt,.pdf,text/plain,application/pdf" 
              name="file" 
              required 
              type="file"
              className="w-full cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Supported: TXT, PDF (up to 10 MB)
          </p>
        </div>

        {error ? (
          <div className="p-4 bg-destructive/10 border border-destructive rounded-md">
            <p className="text-sm text-destructive font-medium">{error}</p>
          </div>
        ) : null}

        <Button 
          disabled={isPending} 
          type="submit"
          className="w-full"
        >
          {isPending ? "Uploading transcript..." : "Upload transcript"}
        </Button>
      </form>
    </section>
  );
}
