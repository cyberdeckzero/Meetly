export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-xl font-bold">Meeting Summarizer</div>
          <div className="space-x-4">
            <a href="/sign-in" className="text-foreground hover:text-foreground/80">
              Sign in
            </a>
            <a href="/sign-up" className="text-foreground hover:text-foreground/80">
              Sign up
            </a>
          </div>
        </div>
      </nav>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-sm text-muted-foreground">
            © 2024 Meeting Summarizer. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
