"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  void error;

  return (
    <main className="status-shell">
      <div className="status-card stack-md">
        <p className="eyebrow">Something broke</p>
        <h1>Request failed</h1>
        <p className="section-copy">
          Something went wrong while processing the request. Please try again.
        </p>
        <button className="button-primary" onClick={reset} type="button">
          Try again
        </button>
      </div>
    </main>
  );
}
