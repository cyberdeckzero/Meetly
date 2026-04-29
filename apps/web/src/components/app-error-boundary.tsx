"use client";

import Link from "next/link";
import { useEffect } from "react";

type AppErrorBoundaryProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

function getSupportReference(error: Error & { digest?: string }) {
  return error.digest ? `Reference ${error.digest}` : "Reference unavailable";
}

export default function AppErrorBoundary({ error, reset }: AppErrorBoundaryProps) {
  const supportReference = getSupportReference(error);

  useEffect(() => {
    console.error("Unhandled application error.", {
      name: error.name,
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-3xl items-center">
        <section
          aria-labelledby="app-error-title"
          className="w-full rounded-[28px] border border-white/10 bg-zinc-900/70 p-8 shadow-2xl shadow-black/30"
        >
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-red-300">
                Application Error
              </p>
              <h1 id="app-error-title" className="text-3xl font-bold tracking-tight">
                Request failed
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-zinc-400">
                Something went wrong while processing this screen. Your data was not exposed in
                this error view. Try again, or return to the dashboard and retry the workflow.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                Support reference
              </p>
              <p className="mt-2 font-mono text-sm text-zinc-300">{supportReference}</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-5 text-sm font-bold text-black transition hover:bg-zinc-200"
                onClick={reset}
                type="button"
              >
                Try again
              </button>
              <Link
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 px-5 text-sm font-bold text-zinc-200 transition hover:bg-white/5"
                href="/dashboard"
              >
                Go to dashboard
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
