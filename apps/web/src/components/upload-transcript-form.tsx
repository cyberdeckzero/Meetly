"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { buildApiUrl } from "@/src/lib/api-client";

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
    <section className="panel stack-md">
      <div className="stack-sm">
        <p className="eyebrow">Upload Transcript</p>
        <h2>Process one meeting end to end.</h2>
        <p className="section-copy">
          TXT and text-based PDF files are supported up to 10 MB. Uploading triggers parsing,
          summarization, chunking, embeddings, and indexed question-answering.
        </p>
      </div>

      <form className="stack-md" onSubmit={handleSubmit}>
        <label className="field">
          <span>Transcript file</span>
          <input accept=".txt,.pdf,text/plain,application/pdf" name="file" required type="file" />
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="button-primary" disabled={isPending} type="submit">
          {isPending ? "Processing meeting..." : "Upload transcript"}
        </button>
      </form>
    </section>
  );
}
