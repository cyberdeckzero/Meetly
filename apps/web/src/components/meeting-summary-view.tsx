import type { MeetingSummary } from "@meeting-intelligence/validation";

type MeetingSummaryViewProps = {
  status: string;
  summary: MeetingSummary | null;
};

export function MeetingSummaryView({ status, summary }: MeetingSummaryViewProps) {
  if (!summary) {
    return (
      <section className="panel stack-md">
        <p className="eyebrow">Summary</p>
        <p className="section-copy">
          {status === "processing"
            ? "This meeting is processing. The page will refresh automatically."
            : status === "summary_ready"
              ? "Summary is ready. Retrieval indexing is still running."
            : "This meeting has not been summarized yet or processing failed."}
        </p>
      </section>
    );
  }

  const classifiedItems = summary.classifiedItems ?? [];

  return (
    <section className="panel stack-lg">
      <div className="stack-sm">
        <p className="eyebrow">Meeting Summary</p>
        <p className="section-copy">{summary.executiveSummary}</p>
      </div>

      <div className="detail-grid">
        <div className="stack-sm">
          <h2>Classified items</h2>
          {classifiedItems.length > 0 ? (
            <ul className="detail-list">
              {classifiedItems.map((item) => (
                <li key={`${item.type}-${item.text}`}>
                  <strong>{item.type.replace("_", " ")}</strong>
                  <span>{item.text}</span>
                  {item.owner ? <span>Owner: {item.owner}</span> : null}
                  {item.suggestedBy ? <span>Suggested by: {item.suggestedBy}</span> : null}
                  {item.committedBy ? <span>Committed by: {item.committedBy}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <ul className="detail-list">
              {summary.keyDecisions.map((decision) => (
                <li key={decision.decision}>{decision.decision}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="stack-sm">
          <h2>Action items</h2>
          <ul className="detail-list">
            {summary.actionItems.map((item) => (
              <li key={`${item.owner}-${item.task}`}>
                <strong>{item.owner}</strong>
                <span>{item.task}</span>
                {item.suggestedBy ? <span>Suggested by: {item.suggestedBy}</span> : null}
                {item.committedBy ? <span>Committed by: {item.committedBy}</span> : null}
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
