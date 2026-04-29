export default function SecurityPage() {
  return (
    <div className="space-y-12 py-16">
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold mb-4">Security & Privacy</h1>
        <p className="text-lg text-muted-foreground mb-12">
          We take security seriously. Here&apos;s how we protect your data.
        </p>

        <div className="space-y-8">
          <div className="space-y-3 border-b border-border pb-8">
            <h2 className="text-2xl font-semibold">File Validation</h2>
            <p className="text-muted-foreground">
              All uploaded files are validated for type (PDF/TXT), size limits, and binary content scanning.
            </p>
          </div>

          <div className="space-y-3 border-b border-border pb-8">
            <h2 className="text-2xl font-semibold">API Key Safety</h2>
            <p className="text-muted-foreground">
              API keys are never logged or exposed in error messages. All external service calls are secured.
            </p>
          </div>

          <div className="space-y-3 border-b border-border pb-8">
            <h2 className="text-2xl font-semibold">Prompt Injection Prevention</h2>
            <p className="text-muted-foreground">
              User content is wrapped in explicit boundaries to prevent injection attacks.
            </p>
          </div>

          <div className="space-y-3 border-b border-border pb-8">
            <h2 className="text-2xl font-semibold">Grounded Answers</h2>
            <p className="text-muted-foreground">
              All RAG answers are grounded in the transcript with proper citations.
            </p>
          </div>

          <div className="space-y-3 border-b border-border pb-8">
            <h2 className="text-2xl font-semibold">Data Privacy</h2>
            <p className="text-muted-foreground">
              Your transcripts and meeting data are stored encrypted and never shared with third parties.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-semibold">Rate Limiting</h2>
            <p className="text-muted-foreground">
              API endpoints are protected with rate limiting to prevent abuse.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
