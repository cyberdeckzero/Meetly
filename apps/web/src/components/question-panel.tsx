"use client";

import { FormEvent, useState, useTransition } from "react";
import { buildApiUrl } from "@/lib/api-client";

type QuestionPanelProps = {
  meetingId: string;
};

type AnswerPayload = {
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

export function QuestionPanel({ meetingId }: QuestionPanelProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnswerPayload | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const question = String(formData.get("question") ?? "");

    startTransition(async () => {
      const response = await fetch(buildApiUrl(`/meetings/${meetingId}/questions`), {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      const payload = (await response.json()) as {
        error?: string;
        answer?: AnswerPayload;
      };

      if (!response.ok || !payload.answer) {
        setError(payload.error ?? "Question could not be answered.");
        return;
      }

      setResult(payload.answer);
    });
  }

  return (
    <section className="panel stack-md">
      <div className="stack-sm">
        <p className="eyebrow">Ask Anything</p>
        <h2>Question this meeting</h2>
        <p className="section-copy">
          Ask for deadlines, commitments, risks, owners, or budget discussions. Answers are
          grounded in transcript chunks and generated meeting artifacts.
        </p>
      </div>

      <form className="stack-md" onSubmit={handleSubmit}>
        <label className="field">
          <span>Your question</span>
          <textarea
            name="question"
            placeholder="What deadlines were mentioned?"
            required
            rows={4}
          />
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="button-primary" disabled={isPending} type="submit">
          {isPending ? "Searching meeting..." : "Ask question"}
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
