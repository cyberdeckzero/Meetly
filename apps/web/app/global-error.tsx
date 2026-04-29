"use client";

import AppErrorBoundary from "@/components/app-error-boundary";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <AppErrorBoundary error={error} reset={reset} />
      </body>
    </html>
  );
}
