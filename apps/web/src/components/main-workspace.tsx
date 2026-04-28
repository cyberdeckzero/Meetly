import { GlobalSearchPanel } from "@/src/components/global-search-panel";
import { MeetingsList } from "@/src/components/meetings-list";
import { UploadTranscriptForm } from "@/src/components/upload-transcript-form";

type MainWorkspaceProps = {
  meetings: Array<{
    id: string;
    title: string;
    sourceFileName: string;
    status: string;
  }>;
};

const capabilityCards = [
  {
    eyebrow: "Upload + Parse",
    title: "Clean text extraction from TXT and PDF meeting transcripts.",
    copy:
      "Uploads are validated, normalized, and stored so the transcript becomes reusable application data instead of a one-off prompt.",
  },
  {
    eyebrow: "Structured AI",
    title: "Executive summaries, decisions, and action items with owners.",
    copy:
      "The AI layer returns structured output contracts so summaries stay predictable enough for persistence and downstream search.",
  },
  {
    eyebrow: "Semantic Search",
    title: "Question one meeting or your entire meeting archive.",
    copy:
      "Retrieval is backed by transcript and summary embeddings, with citations returned so answers remain auditable.",
  },
];

export function MainWorkspace({ meetings }: MainWorkspaceProps) {
  return (
    <main className="landing-shell">
      <section className="hero-grid">
        <div className="hero-panel hero-copy">
          <div className="stack-md">
            <p className="eyebrow">AI Meeting Intelligence</p>
            <h1>Meeting Intelligence Platform</h1>
            <p className="hero-summary">
              Upload meeting transcripts, generate executive summaries and action items, and
              search across past meetings without leaving the main app flow.
            </p>
          </div>

          <div className="stack-md">
            <a className="button-primary" href="#workspace-flow">
              Open workflow
            </a>
            <p className="section-copy">
              The production workflow lives below: upload, review, and search stored meetings.
            </p>
          </div>
        </div>

        <aside className="hero-panel hero-proof" aria-label="Core platform value">
          <span className="proof-kicker">Core workflow</span>
          <ul>
            <li>Upload TXT or text-based PDF transcripts.</li>
            <li>Generate executive summary, key decisions, and action items.</li>
            <li>Search within one meeting or across your full meeting archive.</li>
          </ul>
        </aside>
      </section>

      <section className="feature-section">
        <div className="section-heading">
          <p className="eyebrow">Main App</p>
          <h2>Upload, search, and stored meeting history in one product surface.</h2>
        </div>

        <div className="feature-grid">
          {capabilityCards.map((card) => (
            <article className="feature-card" key={card.title}>
              <p className="card-eyebrow">{card.eyebrow}</p>
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="workspace-grid workspace-stack" id="workspace-flow">
        <UploadTranscriptForm />
        <GlobalSearchPanel />
      </section>

      <section className="feature-section">
        <MeetingsList meetings={meetings} />
      </section>
    </main>
  );
}
