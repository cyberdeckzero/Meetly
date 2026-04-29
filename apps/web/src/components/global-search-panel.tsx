"use client";

import { FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@repo/ui";

type SearchAnswerPayload = {
  status: "grounded" | "partial" | "not_found";
  answer: string;
  citations: Array<{
    id: string;
    meetingId?: string;
    meetingTitle?: string;
    sourceRef?: string;
    quote: string;
  }>;
  confidence: "high" | "medium" | "low";
};

export function GlobalSearchPanel() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchAnswerPayload | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const question = String(formData.get("question") ?? "");

    startTransition(async () => {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ question }),
      });

      const payload = (await response.json()) as {
        error?: string;
        answer?: SearchAnswerPayload;
      };

      if (!response.ok || !payload.answer) {
        setError(payload.error ?? "Search failed.");
        return;
      }

      setResult(payload.answer);
    });
  }

  return (
    <section className="rounded-[28px] border border-blue-500/15 bg-zinc-900/50 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl">
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-blue-400">
          Deep Research
        </p>
        <h2 className="text-2xl font-bold text-white">Ask across every indexed meeting</h2>
        <p className="max-w-2xl text-sm leading-6 text-zinc-500">
          Search transcript chunks, summaries, decisions, and action items with grounded
          citations from your meeting archive.
        </p>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
            Research question
          </span>
          <textarea
            className="min-h-32 w-full resize-y rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none transition focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
            name="question"
            placeholder="What commitments, risks, or budget decisions came up across my meetings?"
            required
            rows={4}
          />
        </label>

        {error ? <p className="text-sm font-medium text-red-400">{error}</p> : null}

        <Button
          className="rounded-xl bg-blue-600 px-6 text-white hover:bg-blue-700"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Researching..." : "Run deep research"}
        </Button>
      </form>

      {result ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-black/25 p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              {result.status}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              {result.confidence} confidence
            </span>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-200">{result.answer}</p>
          {result.citations.length > 0 ? (
            <div className="mt-5 border-t border-white/10 pt-5">
              <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-zinc-500">
                Sources
              </h3>
              <ul className="space-y-3">
              {result.citations.map((citation) => (
                <li
                  className="rounded-xl border border-white/5 bg-zinc-950/50 p-3 text-xs"
                  key={`${citation.id}-${citation.quote}`}
                >
                  {citation.meetingId && citation.meetingTitle ? (
                    <Link
                      className="block font-bold text-blue-400 hover:text-blue-300"
                      href={`/meetings/${citation.meetingId}`}
                    >
                      {citation.meetingTitle}
                    </Link>
                  ) : null}
                  <strong className="mt-1 block text-zinc-300">
                    {citation.sourceRef ?? citation.id}
                  </strong>
                  <span className="mt-2 block leading-5 text-zinc-500">{citation.quote}</span>
                </li>
              ))}
            </ul>
          </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
