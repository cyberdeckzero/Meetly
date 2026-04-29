import { format } from "date-fns";
import { 
  Button, 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  Badge
} from "@repo/ui";
import { MeetingChat } from "@/components/meeting-chat";
import { TranscriptViewer } from "@/components/transcript-viewer";
import { headers } from "next/headers";
import Link from "next/link";

const API_URL = process.env.API_URL || "http://localhost:3001";

export const dynamic = "force-dynamic";

interface MeetingActionItem {
  owner: string;
  suggestedBy?: string;
  committedBy?: string;
  task: string;
  deadline: string;
  deadlineType: "explicit" | "inferred" | "unspecified";
  status: "open" | "done" | "blocked" | "unspecified";
  sourceQuote: string;
  confidence: "high" | "medium" | "low";
}

interface MeetingSummary {
  executiveSummary: string;
  keyDecisions: Array<{
    decision: string;
    owner: string;
    sourceQuote: string;
    confidence: "high" | "medium" | "low";
  }>;
  classifiedItems: Array<{
    type: string;
    text: string;
    owner?: string;
    suggestedBy?: string;
    committedBy?: string;
    sourceQuote: string;
    confidence: "high" | "medium" | "low";
  }>;
  actionItems: MeetingActionItem[];
}

interface Meeting {
  id: string;
  title: string;
  sourceFileName: string;
  sourceFileType: string;
  transcript: string;
  summary: MeetingSummary | null;
  actionItems: MeetingActionItem[];
  status: "processing" | "summary_ready" | "ready" | "failed";
  createdAt: string;
  updatedAt: string;
}

async function getMeeting(meetingId: string): Promise<Meeting | null> {
  try {
    const requestHeaders = await headers();
    const response = await fetch(`${API_URL}/meetings/${meetingId}`, {
      cache: "no-store",
      headers: {
        cookie: requestHeaders.get("cookie") ?? "",
      },
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data.meeting;
  } catch (error) {
    console.error("Failed to fetch meeting:", error);
    return null;
  }
}

export default async function MeetingPage({
  params,
}: {
  params: Promise<{ meetingId: string }>;
}) {
  const { meetingId } = await params;
  const meeting = await getMeeting(meetingId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ready":
        return "bg-green-500/10 text-green-400 border border-green-500/20";
      case "processing":
        return "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20";
      case "failed":
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      case "summary_ready":
        return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      default:
        return "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20";
    }
  };

  if (!meeting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <h1 className="text-2xl font-bold mb-2">Meeting Not Found</h1>
        <p className="text-muted-foreground mb-4">The meeting you&apos;re looking for doesn&apos;t exist</p>
        <Link href="/meetings" className="text-primary hover:underline">
          Back to Meetings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center bg-zinc-900/50 p-6 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div>
          <h1 className="text-3xl font-bold text-white">{meeting.title}</h1>
          <p className="text-zinc-400 mt-1">
            {meeting.sourceFileName}
          </p>
        </div>
        <div className="flex gap-2">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(
              meeting.status
            )}`}
          >
            {meeting.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <MeetingChat meetingId={meetingId} />

          {meeting.summary && (
            <section className="bg-zinc-900/30 p-10 rounded-3xl border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] rounded-full -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-blue-500 rounded-full" />
                Executive Summary
              </h2>
              <div className="space-y-6">
                {meeting.summary.executiveSummary.split("\n\n").map((paragraph, i) => (
                  <p key={i} className="text-zinc-400 leading-[1.8] text-base font-light tracking-wide">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          )}

          {meeting.actionItems.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Action Items</h2>
              <div className="grid gap-3">
                {meeting.actionItems.map((item, idx) => (
                  <div key={idx} className="p-5 bg-zinc-900/50 border border-white/5 rounded-2xl hover:border-blue-500/30 transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 mt-1 flex-shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        ✓
                      </div>
                      <div className="space-y-2">
                        <p className="font-bold text-white text-sm">{item.task}</p>
                        <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
                          <span className="flex items-center gap-1.5">
                            <span className="text-zinc-600">Owner:</span> 
                            <span className="font-medium text-zinc-300">{item.owner}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="text-zinc-600">Deadline:</span> 
                            <span className="font-medium text-zinc-300">{item.deadline}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {meeting.summary?.keyDecisions && meeting.summary.keyDecisions.length > 0 && (
            <section className="bg-zinc-900/30 p-8 rounded-3xl border border-white/5">
              <h2 className="text-xl font-bold text-white mb-4">Key Decisions</h2>
              <ul className="space-y-3">
                {meeting.summary.keyDecisions.map((decision, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                    <span className="text-zinc-400 text-sm">{decision.decision}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {meeting.summary?.classifiedItems && meeting.summary.classifiedItems.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Classified Items</h2>
              <div className="grid gap-3">
                {meeting.summary.classifiedItems.map((item, idx) => (
                  <div key={idx} className="p-4 bg-zinc-900/20 border border-white/5 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-[9px] uppercase tracking-widest bg-zinc-800 text-zinc-400 border-none">
                        {item.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed">{item.text}</p>
                    {item.owner && (
                      <p className="text-xs text-zinc-500 mt-2 flex items-center gap-1.5">
                        <span className="text-zinc-600">Owner:</span> {item.owner}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <TranscriptViewer transcript={meeting.transcript} />
        </div>

        <div className="space-y-6">
          <Card className="bg-zinc-900/50 border-white/5 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg text-white">Meeting Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <dt className="text-zinc-500">ID</dt>
                  <dd className="font-mono text-zinc-400 bg-white/5 px-2 py-0.5 rounded text-[10px]">{meeting.id}</dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <dt className="text-zinc-500">Source File</dt>
                  <dd className="text-white font-medium">{meeting.sourceFileName}</dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <dt className="text-zinc-500">File Type</dt>
                  <dd className="text-white font-medium uppercase">{meeting.sourceFileType}</dd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <dt className="text-zinc-500">Created</dt>
                  <dd className="text-zinc-400">
                    {format(new Date(meeting.createdAt), "MMM d, yyyy • HH:mm")}
                  </dd>
                </div>
                <div className="flex justify-between items-center py-2">
                  <dt className="text-zinc-500">Updated</dt>
                  <dd className="text-zinc-400">
                    {format(new Date(meeting.updatedAt), "MMM d, yyyy • HH:mm")}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-zinc-800 to-zinc-950 border-white/5">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-bold text-white text-sm">Need help?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Contact our support team for help with advanced summarization or RAG configuration.
              </p>
              <Button variant="outline" className="w-full text-xs border-white/10 hover:bg-white/5 text-white">Support Center</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
