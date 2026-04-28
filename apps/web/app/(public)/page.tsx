export default function LandingPage() {
  return (
    <div className="space-y-16 py-16">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <h1 className="text-5xl font-bold tracking-tight">
            Extract Intelligence from Your Meetings
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Upload meeting transcripts and get AI-powered summaries, action items, and instant answers to your questions.
          </p>
          <div className="flex gap-4">
            <a
              href="/sign-up"
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90"
            >
              Get Started Free
            </a>
            <a
              href="/security"
              className="px-6 py-3 border border-border rounded-lg font-semibold hover:bg-muted"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-12">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Fast Summarization</h3>
              <p className="text-muted-foreground">Get executive summaries in seconds</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Action Items</h3>
              <p className="text-muted-foreground">Extracted with owners and deadlines</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Ask Questions</h3>
              <p className="text-muted-foreground">Get grounded answers from your transcript</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
