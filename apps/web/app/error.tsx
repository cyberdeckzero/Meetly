"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="status-shell">
      <div className="status-card stack-md">
        <p className="eyebrow">Something broke</p>
        <h1>Request failed</h1>
        <p className="section-copy">{error.message}</p>
        <button className="button-primary" onClick={reset} type="button">
          Try again
        </button>
      </div>
    </main>
  );
}
