import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="status-shell">
      <div className="status-card stack-md">
        <p className="eyebrow">Not found</p>
        <h1>Meeting not found</h1>
        <p className="section-copy">
          The meeting may not exist, or it may have been deleted.
        </p>
        <Link className="button-primary" href="/">
          Return to workspace
        </Link>
      </div>
    </main>
  );
}
