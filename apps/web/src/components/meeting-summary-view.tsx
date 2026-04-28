import type { MeetingSummary } from "@meeting-intelligence/validation";

type MeetingSummaryViewProps = {
  summary: MeetingSummary | null;
};

export function MeetingSummaryView({ summary }: MeetingSummaryViewProps) {
  if (!summary) {
    return (
      <section className="panel stack-md">
        <p className="eyebrow">Summary</p>
        <p className="section-copy">
          This meeting has not been summarized yet or processing failed.
        </p>
      </section>
    );
  }

  return (
    <section className="panel stack-lg">
      <div className="stack-sm">
        <p className="eyebrow">Meeting Summary</p>
        <p className="section-copy">{summary.executiveSummary}</p>
      </div>

      <div className="detail-grid">
        <div className="stack-sm">
          <h2>Key decisions</h2>
          <ul className="detail-list">
            {summary.keyDecisions.map((decision) => (
              <li key={decision}>{decision}</li>
            ))}
          </ul>
        </div>

        <div className="stack-sm">
          <h2>Action items</h2>
          <ul className="detail-list">
            {summary.actionItems.map((item) => (
              <li key={`${item.owner}-${item.task}`}>
                <strong>{item.owner}</strong>
                <span>{item.task}</span>
                <span>Deadline: {item.deadline}</span>
                <span>Status: {item.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
