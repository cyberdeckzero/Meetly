import { UploadTranscriptForm } from "@/components/upload-transcript-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui";
import Link from "next/link";
import { format } from "date-fns";
import { headers } from "next/headers";
import { getDashboardMetrics } from "@/lib/dashboard-metrics";

const API_URL = process.env.API_URL || "http://localhost:3001";

export const dynamic = "force-dynamic";

interface Meeting {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  actionItems?: Array<{ status?: string }>;
  summary?: {
    keyDecisions?: unknown[];
  } | null;
}

async function getMeetings(): Promise<Meeting[]> {
  try {
    const requestHeaders = await headers();
    const response = await fetch(`${API_URL}/meetings`, {
      cache: "no-store",
      headers: {
        cookie: requestHeaders.get("cookie") ?? "",
      },
    });
    const data = await response.json();
    return data.meetings || [];
  } catch (error) {
    console.error("Failed to fetch meetings:", error);
    return [];
  }
}

export default async function DashboardPage() {
  const allMeetings = await getMeetings();
  const recentMeetings = allMeetings.slice(0, 5);
  const metrics = getDashboardMetrics(allMeetings);

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Upload Card */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-[32px] blur opacity-10 group-hover:opacity-20 transition duration-1000" />
            <Card className="relative overflow-hidden border-white/5 bg-zinc-900/40 backdrop-blur-2xl rounded-[32px]">
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl text-white">Process New Meeting</CardTitle>
                <CardDescription className="text-zinc-500">Instant summarization, RAG chunking, and action item extraction.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <UploadTranscriptForm />
              </CardContent>
            </Card>
          </div>

          {/* Recent Meetings */}
          <section className="space-y-6">
            <div className="flex justify-between items-end px-2">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Intelligence Library</h2>
                <p className="text-xs text-zinc-500 mt-1 font-medium">Your most recently indexed conversations.</p>
              </div>
              <Link href="/meetings" className="text-xs font-bold text-blue-500 hover:text-blue-400 uppercase tracking-widest transition-colors">
                View All Library →
              </Link>
            </div>
            
            <div className="grid gap-4">
              {recentMeetings.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-white/5 rounded-[32px] bg-white/[0.02]">
                  <p className="text-zinc-500 font-medium italic">Your library is currently empty.</p>
                </div>
              ) : (
                recentMeetings.map((meeting) => (
                  <Link 
                    key={meeting.id} 
                    href={`/meetings/${meeting.id}`}
                    className="group flex items-center justify-between p-6 rounded-3xl border border-white/5 bg-zinc-900/30 hover:bg-zinc-900/80 transition-all duration-300"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-500 border border-white/5">
                        📄
                      </div>
                      <div>
                        <p className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors leading-tight">
                          {meeting.title}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          {format(new Date(meeting.createdAt), "MMMM d, yyyy • HH:mm")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="hidden sm:flex flex-col items-end">
                        <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">Status</span>
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/10">
                          {meeting.status}
                        </span>
                      </div>
                      
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <Card className="bg-zinc-950 border-white/5 rounded-[32px] overflow-hidden">
            <CardHeader className="bg-white/[0.03] border-b border-white/5">
              <CardTitle className="text-lg text-white">Library Status</CardTitle>
              <CardDescription className="text-zinc-500 text-xs">Real-time totals from your meeting archive.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              {[
                ["Total Meetings", metrics.totalMeetings],
                ["Ready for Search", metrics.readyMeetings],
                ["Processing", metrics.processingMeetings],
                ["Open Action Items", metrics.openActionItems],
                ["Key Decisions", metrics.keyDecisions],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                    {label}
                  </span>
                  <span className="text-2xl font-bold text-white">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
