import Link from "next/link";

type MeetingsListProps = {
  meetings: Array<{
    id: string;
    title: string;
    sourceFileName: string;
    status: string;
  }>;
};

export function MeetingsList({ meetings }: MeetingsListProps) {
  return (
    <section className="panel stack-md">
      <div className="stack-sm">
        <p className="eyebrow">Meeting Archive</p>
        <h2>Your uploaded meetings</h2>
      </div>

      {meetings.length === 0 ? (
        <p className="section-copy">
          No meetings yet. Upload a transcript to generate the first summary and search index.
        </p>
      ) : (
        <div className="meeting-list">
          {meetings.map((meeting) => (
            <Link className="meeting-row" href={`/meetings/${meeting.id}`} key={meeting.id}>
              <div>
                <h3>{meeting.title}</h3>
                <p>{meeting.sourceFileName}</p>
              </div>
              <span className={`status-pill status-${meeting.status}`}>{meeting.status}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
