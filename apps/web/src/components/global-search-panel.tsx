"use client";

import { FormEvent, useState, useTransition } from "react";
import { buildApiUrl } from "@/lib/api-client";

type SearchAnswerPayload = {
  answer: string;
  answerStatus: "grounded" | "not_found";
  citations: Array<{
    sourceDocumentId: string;
    sourceRef?: string;
    speaker?: string;
    timestamp?: string;
    supportingQuote: string;
  }>;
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
      const response = await fetch(buildApiUrl("/search"), {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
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
    <section className="panel stack-md">
      <div className="stack-sm">
        <p className="eyebrow">Meeting Archive Search</p>
        <h2>Ask one question against your stored meeting history.</h2>
        <p className="section-copy">
          Use semantic search to answer questions like budget decisions, commitments, deadlines,
          risks, and launch timing across every uploaded meeting.
        </p>
      </div>

      <form className="stack-md" onSubmit={handleSubmit}>
        <label className="field">
          <span>Cross-meeting question</span>
          <textarea
            name="question"
            placeholder="Budget discussion summary?"
            required
            rows={4}
          />
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="button-secondary" disabled={isPending} type="submit">
          {isPending ? "Searching meetings..." : "Search across meetings"}
        </button>
      </form>

      {result ? (
        <div className="answer-card stack-sm">
          <p className="status-inline">Status: {result.answerStatus}</p>
          <p>{result.answer}</p>
          <div className="stack-sm">
            <h3>Citations</h3>
            <ul className="detail-list">
              {result.citations.map((citation) => (
                <li key={`${citation.sourceDocumentId}-${citation.supportingQuote}`}>
                  <strong>{citation.sourceRef ?? citation.sourceDocumentId}</strong>
                  {citation.speaker || citation.timestamp ? (
                    <span>
                      {[citation.timestamp, citation.speaker].filter(Boolean).join(" · ")}
                    </span>
                  ) : null}
                  <span>{citation.supportingQuote}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </section>
  );
}
