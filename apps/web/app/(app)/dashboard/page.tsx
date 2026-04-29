import { UploadTranscriptForm } from "@/components/upload-transcript-form";
import { DashboardStats } from "@/components/dashboard-stats";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Separator } from "@repo/ui";
import Link from "next/link";
import { format } from "date-fns";
import { headers } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:3001";

export const dynamic = "force-dynamic";

interface Meeting {
  id: string;
  title: string;
  status: string;
  createdAt: string;
}

async function getMeetings(): Promise<Meeting[]> {
  try {
    const requestHeaders = await headers();
    const response = await fetch(`${API_URL}/meetings`, {
      cache: 'no-store',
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

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Hero Header */}
      {/* <div className="relative p-10 rounded-[40px] bg-zinc-900/50 border border-white/5 backdrop-blur-xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full -mr-64 -mt-64 group-hover:bg-blue-500/20 transition-all duration-1000" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-500/5 blur-[100px] rounded-full -ml-32 -mb-32 group-hover:bg-purple-500/10 transition-all duration-1000" />
        
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Live Intelligence
            </div>
            <h1 className="text-5xl font-bold tracking-tight text-white leading-tight">
              Deep Intelligence <br />
              <span className="text-zinc-500">at your fingertips.</span>
            </h1>
            <p className="text-zinc-400 max-w-lg text-lg font-light leading-relaxed">
              Your meeting library has been synchronized. All insights are ready for retrieval.
            </p>
          </div>
          <div className="flex gap-4">
            <Button variant="outline" className="h-14 px-8 border-white/10 text-white hover:bg-white/5 rounded-2xl text-sm font-bold backdrop-blur-md">
              Settings
            </Button>
            <Button className="h-14 px-8 bg-blue-600 hover:bg-blue-700 text-white border-none rounded-2xl text-sm font-bold shadow-xl shadow-blue-500/20">
              Refresh Index
            </Button>
          </div>
        </div>
      </div> */}

      {/* Stats Row */}
      {/* <DashboardStats totalMeetings={allMeetings.length} /> */}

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
              <CardTitle className="text-lg text-white">System Insights</CardTitle>
              <CardDescription className="text-zinc-500 text-xs">Platform utilization metrics.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Sentiment Analysis</span>
                  <span className="text-sm font-bold text-green-400">92% Positive</span>
                </div>
                <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden p-0.5 border border-white/5">
                  <div className="h-full w-[92%] bg-gradient-to-r from-green-600 to-emerald-400 rounded-full" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Decision Accuracy</span>
                  <span className="text-sm font-bold text-blue-400">88%</span>
                </div>
                <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden p-0.5 border border-white/5">
                  <div className="h-full w-[88%] bg-gradient-to-r from-blue-600 to-indigo-400 rounded-full" />
                </div>
              </div>

              <Separator className="bg-white/5" />
              
              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase text-zinc-600 tracking-widest">Active Contributors</p>
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-4 border-zinc-950 bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-white shadow-lg">
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-blue-500 underline cursor-pointer">Manage Team</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative group overflow-hidden border-none rounded-[32px] bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-800 p-1">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 pointer-events-none" />
            <CardContent className="relative bg-zinc-950/20 backdrop-blur-sm p-8 rounded-[31px] space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-xl">
                💎
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">Scale Your Intelligence</h3>
                <p className="text-sm text-white/70 leading-relaxed font-light">
                  Custom fine-tuned LLMs, priority GPU clusters, and SSO integration for your entire organization.
                </p>
              </div>
              <Button className="w-full h-14 bg-white text-blue-700 hover:bg-zinc-100 rounded-2xl font-bold text-sm transition-all shadow-xl shadow-black/20">
                Upgrade to Enterprise
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
