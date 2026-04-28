import Link from "next/link";
import { notFound } from "next/navigation";
import { findMeetingById } from "@meeting-intelligence/db";
import { MeetingSummaryView } from "@/src/components/meeting-summary-view";
import { QuestionPanel } from "@/src/components/question-panel";

export const dynamic = "force-dynamic";

type MeetingPageProps = {
  params: Promise<{
    meetingId: string;
  }>;
};

export default async function MeetingPage({ params }: MeetingPageProps) {
  const { meetingId } = await params;
  const meeting = await findMeetingById(meetingId);

  if (!meeting) {
    notFound();
  }

  return (
    <main className="workspace-shell">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Meeting Detail</p>
          <h1>{meeting.title}</h1>
          <p className="section-copy">
            Source file: {meeting.sourceFileName} · Status: {meeting.status}
          </p>
        </div>

        <Link className="button-secondary" href="/">
          Back to workspace
        </Link>
      </header>

      <div className="stack-lg">
        <MeetingSummaryView summary={meeting.summary} />

        <section className="panel stack-sm">
          <p className="eyebrow">Transcript</p>
          <p className="transcript-preview">{meeting.transcript}</p>
        </section>

        <QuestionPanel meetingId={meeting.id} />
      </div>
    </main>
  );
}
